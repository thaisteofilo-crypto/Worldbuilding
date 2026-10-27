/*
 * SEG-02 · Inventário e teste de autorização de todas as rotas de API.
 *
 *   node scripts/test-authz.ts                 checagem estática (sem servidor)
 *   E2E_BASE_URL=https://preview… node scripts/test-authz.ts
 *       + chama cada rota/método como anônima e (com KORU_COOKIE_LEITORA)
 *         como leitora sem papel de admin, esperando 401/403 nas protegidas.
 *
 * Falha quando: aparece rota ou método sem classificação; rota "admin" sem
 * requireAdmin(); rota protegida que responde algo diferente de 401/403 a
 * quem não é admin. Rode contra um servidor com banco (não KORU_OFFLINE,
 * que libera o admin em desenvolvimento).
 */

import fs from "node:fs"
import path from "node:path"

type Metodo = "GET" | "POST" | "PUT" | "PATCH" | "DELETE"
/** publica: qualquer pessoa; admin: requireAdmin(); segredo: Bearer do pg_cron ou admin. */
type Acesso = "publica" | "admin" | "segredo"
interface Regra {
  acesso: Partial<Record<Metodo, Acesso>>
  motivo: string
}

const MUTANTES: readonly Metodo[] = ["POST", "PUT", "PATCH", "DELETE"]

/* Inventário em código. Toda rota de app/api precisa estar aqui. */
const ROTAS: Record<string, Regra> = {
  "admin/conversas/[id]/toggle-hidden": { acesso: { POST: "admin" }, motivo: "moderação" },
  "admin/leads": { acesso: { GET: "admin" }, motivo: "dados de contas" },
  analytics: { acesso: { GET: "admin" }, motivo: "painel do admin" },
  "analyze-emotion": { acesso: { POST: "admin" }, motivo: "IA (custo)" },
  "analyze-universe": { acesso: { POST: "admin" }, motivo: "IA (custo)" },
  "auth/google": { acesso: { GET: "publica" }, motivo: "login" },
  "auth/logout": { acesso: { POST: "publica" }, motivo: "sair da própria conta" },
  "auth/preferencias": { acesso: { GET: "publica", PATCH: "publica" }, motivo: "opt-out da própria conta (RLS)" },
  "auth/register": { acesso: { POST: "publica" }, motivo: "cadastro sem poder de escrita" },
  "auth/sign-out": { acesso: { POST: "publica" }, motivo: "sair da própria conta" },
  "auth/user-login": { acesso: { POST: "publica" }, motivo: "login" },
  banners: { acesso: { GET: "publica", POST: "admin", DELETE: "admin" }, motivo: "imagens da home" },
  "card-images": { acesso: { GET: "publica", POST: "admin", DELETE: "admin" }, motivo: "capas" },
  "characters/image": { acesso: { GET: "publica", POST: "admin", DELETE: "admin" }, motivo: "retratos" },
  characters: { acesso: { GET: "publica", POST: "admin", PATCH: "admin", DELETE: "admin" }, motivo: "fichas" },
  chat: { acesso: { POST: "admin" }, motivo: "IA do admin (custo)" },
  docs: { acesso: { GET: "publica" }, motivo: "lista de textos" },
  documents: { acesso: { GET: "admin", PATCH: "admin", DELETE: "admin" }, motivo: "legado do admin" },
  "documents/upload": { acesso: { POST: "admin" }, motivo: "legado do admin" },
  e: { acesso: { POST: "publica", GET: "publica", DELETE: "publica" }, motivo: "ingestão de eventos (GET/DELETE só em dev offline, 404 fora dele)" },
  editor: { acesso: { GET: "admin", PUT: "admin" }, motivo: "edição de texto" },
  "editor/upload": { acesso: { POST: "admin" }, motivo: "mídia do editor" },
  "gallery/metadata": { acesso: { GET: "publica", POST: "admin", DELETE: "admin" }, motivo: "galeria" },
  gallery: { acesso: { GET: "publica", POST: "admin", DELETE: "admin" }, motivo: "galeria" },
  "image-positions": { acesso: { GET: "publica", POST: "admin" }, motivo: "enquadramento" },
  "koru-chat/history/[id]": { acesso: { GET: "publica" }, motivo: "conversa da própria sessão (cookie)" },
  "koru-chat/history": { acesso: { GET: "publica" }, motivo: "conversas da própria sessão (cookie)" },
  "koru-chat/new-conversation": { acesso: { POST: "publica" }, motivo: "só limpa um cookie" },
  "koru-chat": { acesso: { POST: "publica" }, motivo: "chat público com limite (429 na 21ª em 10 min)" },
  "media-images": { acesso: { GET: "publica" }, motivo: "imagens públicas" },
  projects: { acesso: { GET: "admin", POST: "admin", PATCH: "admin", DELETE: "admin" }, motivo: "admin" },
  revalidate: { acesso: { POST: "segredo" }, motivo: "pg_cron (Bearer) ou admin" },
  search: { acesso: { GET: "publica" }, motivo: "busca" },
  settings: { acesso: { GET: "admin", POST: "admin" }, motivo: "chaves do admin" },
  "settings/test": { acesso: { POST: "admin" }, motivo: "IA (custo)" },
  "setup-buckets": { acesso: { POST: "admin" }, motivo: "a apagar (P5)" },
  "site-content": { acesso: { GET: "publica", PATCH: "admin" }, motivo: "textos da home" },
  "suggest-tasks": { acesso: { POST: "admin" }, motivo: "IA (custo)" },
  tasks: { acesso: { GET: "admin", POST: "admin", PATCH: "admin", PUT: "admin", DELETE: "admin" }, motivo: "admin" },
}

/* Rotas públicas que mudam algo: justificadas uma a uma acima. */
const PUBLICAS_MUTANTES = new Set([
  "auth/logout:POST",
  "auth/preferencias:PATCH",
  "auth/register:POST",
  "auth/sign-out:POST",
  "auth/user-login:POST",
  "e:POST",
  "e:DELETE",
  "koru-chat:POST",
  "koru-chat/new-conversation:POST",
])

const RAIZ_API = path.join(process.cwd(), "app", "api")

function rotas(dir = RAIZ_API): string[] {
  if (!fs.existsSync(dir)) return []
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const p = path.join(dir, e.name)
    if (e.isDirectory()) return rotas(p)
    return e.name === "route.ts" ? [p] : []
  })
}

function metodos(fonte: string): Metodo[] {
  const achados = new Set<Metodo>()
  for (const m of fonte.matchAll(/export\s+(?:async\s+)?function\s+(GET|POST|PUT|PATCH|DELETE)\b/g)) achados.add(m[1] as Metodo)
  for (const m of fonte.matchAll(/export\s*\{([^}]+)\}/g)) {
    for (const nome of m[1].split(",").map((s) => s.trim().split(/\s+as\s+/).pop()!)) {
      if (["GET", "POST", "PUT", "PATCH", "DELETE"].includes(nome)) achados.add(nome as Metodo)
    }
  }
  return [...achados]
}

const falhas: string[] = []
const linhas: string[] = []
const arquivos = rotas()

for (const arquivo of arquivos) {
  const chave = path.relative(RAIZ_API, path.dirname(arquivo)).split(path.sep).join("/")
  const fonte = fs.readFileSync(arquivo, "utf8")
  const regra = ROTAS[chave]
  if (!regra) {
    falhas.push(`rota sem classificação: /api/${chave}`)
    continue
  }
  for (const m of metodos(fonte)) {
    const acesso = regra.acesso[m]
    if (!acesso) {
      falhas.push(`método sem classificação: ${m} /api/${chave}`)
      continue
    }
    if (acesso === "publica" && MUTANTES.includes(m) && !PUBLICAS_MUTANTES.has(`${chave}:${m}`)) {
      falhas.push(`rota mutante pública sem justificativa: ${m} /api/${chave}`)
    }
    if (acesso === "admin" && !/requireAdmin\(/.test(fonte)) {
      falhas.push(`sem requireAdmin(): ${m} /api/${chave}`)
    }
    if (acesso === "segredo" && !/segredoDeRevalidacaoConfere\(/.test(fonte)) {
      falhas.push(`sem conferência de segredo: ${m} /api/${chave}`)
    }
    linhas.push(`${m.padEnd(6)} /api/${chave.padEnd(36)} ${acesso.padEnd(8)} ${regra.motivo}`)
  }
}
for (const chave of Object.keys(ROTAS)) {
  if (!arquivos.some((a) => a.split(path.sep).join("/").endsWith(`app/api/${chave}/route.ts`))) {
    falhas.push(`inventário cita rota que não existe: /api/${chave}`)
  }
}

console.log(`Inventário: ${linhas.length} métodos em ${arquivos.length} rotas\n`)
console.log(linhas.join("\n"))

/* ─── Teste por HTTP (opcional) ────────────────────────────────────── */
async function http() {
  const base = process.env.E2E_BASE_URL
  if (!base) return
  const papeis: { nome: string; cookie: string | undefined }[] = [
    { nome: "anônima", cookie: undefined },
    ...(process.env.KORU_COOKIE_LEITORA ? [{ nome: "leitora", cookie: process.env.KORU_COOKIE_LEITORA }] : []),
  ]
  console.log(`\nHTTP contra ${base} (${papeis.map((p) => p.nome).join(", ")})`)
  for (const [chave, regra] of Object.entries(ROTAS)) {
    const caminho = "/api/" + chave.replace(/\[[^\]]+\]/g, "00000000-0000-4000-8000-000000000000")
    for (const [m, acesso] of Object.entries(regra.acesso) as [Metodo, Acesso][]) {
      if (acesso === "publica") continue
      for (const papel of papeis) {
        const r = await fetch(new URL(caminho, base), {
          method: m,
          redirect: "manual",
          headers: { "content-type": "application/json", ...(papel.cookie ? { cookie: papel.cookie } : {}) },
          body: m === "GET" ? undefined : "{}",
        }).catch(() => null)
        const status = r?.status ?? 0
        if (status !== 401 && status !== 403) falhas.push(`${papel.nome}: ${m} ${caminho} respondeu ${status} (esperado 401/403)`)
      }
    }
  }
}

await http()

if (falhas.length) {
  console.log(`\n✗ ${falhas.length} problema(s):`)
  for (const f of falhas) console.log(`  - ${f}`)
  process.exit(1)
}
console.log("\n✓ Todas as rotas classificadas e protegidas.")
