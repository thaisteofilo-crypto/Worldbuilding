/*
 * SB-01 — cobertura do Storybook.
 * Lista todo .tsx de components/** que renderiza JSX e diz se alguma story
 * (stories/**) o importa direta ou indiretamente (via _amostras, _fetch etc.).
 * Arquivos que não rodam no navegador ficam fora: os listados em FORA abaixo
 * (espelho de stories/LEIA-ME.md) e os marcados com "server-only".
 * Uso: node scripts/storybook-cobertura.mjs [--json]
 */
import { readFileSync, readdirSync, statSync } from "node:fs"
import { join, relative, dirname, resolve } from "node:path"

import { fileURLToPath } from "node:url"
const raiz = resolve(dirname(fileURLToPath(import.meta.url)), "..")
const ler = (p) => readFileSync(p, "utf8")
function andar(dir, filtro, out = []) {
  for (const n of readdirSync(dir)) {
    const p = join(dir, n)
    if (statSync(p).isDirectory()) andar(p, filtro, out)
    else if (filtro(p)) out.push(p)
  }
  return out
}
const norm = (p) => relative(raiz, p).replaceAll("\\", "/")

/* Fora do navegador ou sem UI própria (ver stories/LEIA-ME.md). */
const FORA = new Set(
  ler(join(raiz, "stories/LEIA-ME.md"))
    .split("\n")
    .map((l) => l.match(/^- `(components\/[^`]+)`/)?.[1])
    .filter(Boolean),
)

const componentes = andar(join(raiz, "components"), (p) => p.endsWith(".tsx"))
  .filter((p) => /<[A-Za-z]/.test(ler(p)) && /return|=>\s*\(/.test(ler(p)))
const stories = andar(join(raiz, "stories"), (p) => /\.(tsx?|mdx)$/.test(p))

/* Resolve imports a partir das stories, seguindo arquivos de apoio em stories/. */
function resolver(de, spec) {
  let base
  if (spec.startsWith("@/")) base = join(raiz, spec.slice(2))
  else if (spec.startsWith(".")) base = resolve(dirname(de), spec)
  else return null
  for (const ext of ["", ".tsx", ".ts", "/index.tsx", "/index.ts"]) {
    try { if (statSync(base + ext).isFile()) return base + ext } catch {}
  }
  return null
}
const cobertos = new Set()
const storiesDe = new Map() // componente -> stories que o mostram
function seguir(arq, profundidade, story = norm(arq), visto = new Set()) {
  if (visto.has(arq)) return
  visto.add(arq)
  for (const m of ler(arq).matchAll(/(?:from|import)\s*\(?\s*"([^"]+)"/g)) {
    const alvo = resolver(arq, m[1])
    if (!alvo) continue
    const r = norm(alvo)
    if (r.startsWith("components/")) {
      cobertos.add(r)
      if (!storiesDe.has(r)) storiesDe.set(r, new Set())
      storiesDe.get(r).add(story)
    } else if (r.startsWith("stories/") && profundidade < 3) seguir(alvo, profundidade + 1, story, visto)
  }
}
for (const s of stories) seguir(s, 0)

const lista = componentes.map(norm).filter((c) => !FORA.has(c) && !/^import "server-only"/m.test(ler(join(raiz, c))))
const faltando = lista.filter((c) => !cobertos.has(c))
if (process.argv.includes("--json")) {
  console.log(JSON.stringify({ total: lista.length, comStory: lista.length - faltando.length, faltando, fora: [...FORA] }, null, 2))
} else {
  console.log(`SB-01 cobertura: ${lista.length - faltando.length}/${lista.length} componentes com story (${FORA.size} fora, ver stories/LEIA-ME.md)`)
  for (const f of faltando) console.log("- sem story: " + f)
}

/*
 * --diff: todo components/** alterado na rodada (git diff contra HEAD +
 * arquivos novos) precisa de uma story alterada que o mostre (SB-01).
 */
let semStoryAlterada = []
if (process.argv.includes("--diff")) {
  const { execSync } = await import("node:child_process")
  const git = (a) => execSync(`git -c safe.directory=* ${a}`, { cwd: raiz, encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).split("\n").filter(Boolean)
  // --relative: caminhos a partir de koru-viewer/ (o repositório começa acima).
  const mudados = new Set([...git("diff --name-only --relative HEAD"), ...git("ls-files --others --exclude-standard")])
  const comps = [...mudados].filter((f) => f.startsWith("components/") && f.endsWith(".tsx") && lista.includes(f))
  semStoryAlterada = comps.filter((c) => ![...(storiesDe.get(c) ?? [])].some((st) => mudados.has(st)))
  console.log(`\nSB-01 diff: ${comps.length} componentes alterados, ${comps.length - semStoryAlterada.length} com story alterada`)
  for (const c of semStoryAlterada) console.log(`- story não mudou: ${c} (stories: ${[...(storiesDe.get(c) ?? [])].join(", ") || "nenhuma"})`)
}
process.exitCode = faltando.length || semStoryAlterada.length ? 1 : 0
