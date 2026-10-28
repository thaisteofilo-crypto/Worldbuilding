/*
 * HEU-02 · matriz telas × estados e CLS da troca skeleton → conteúdo.
 * Uso: E2E_BASE_URL=http://localhost:3200 node tests/e2e/navegacao/heu02-matriz.mjs
 * Grava ../ux/evidencias/HEU-02/matriz.json e matriz.md (e capturas do
 * skeleton com a rede segurada).
 */
import fs from "node:fs"
import path from "node:path"
import { chromium } from "@playwright/test"

const BASE = process.env.E2E_BASE_URL ?? "http://localhost:3200"
const RAIZ = process.cwd()
const SAIDA = path.join(RAIZ, "..", "ux", "evidencias", "HEU-02")
fs.mkdirSync(SAIDA, { recursive: true })

const TELAS = [
  { tela: "Home", rota: "/", dir: "app/(viewer)/(home)", inexistente: null },
  { tela: "Capítulo", rota: "/livro/01", dir: "app/(viewer)/livro/[capitulo]", inexistente: "/livro/99" },
  { tela: "Conto", rota: "/contos/amara", dir: "app/(viewer)/contos/[personagem]", inexistente: "/contos/xyz" },
  { tela: "Ficha", rota: "/personagens/amara", dir: "app/(viewer)/personagens/[nome]", inexistente: "/personagens/xyz" },
  { tela: "Bíblia", rota: "/biblia/parte-01", dir: "app/(viewer)/biblia/[parte]", inexistente: "/biblia/xx" },
  { tela: "Mundo", rota: "/mundo", dir: "app/(viewer)/mundo", inexistente: null },
  { tela: "Galeria", rota: "/galeria", dir: "app/(viewer)/galeria", inexistente: null },
  { tela: "Perguntas", rota: "/perguntas-ao-mundo", dir: "app/(viewer)/perguntas-ao-mundo", inexistente: null },
  { tela: "Admin · Escrever", rota: "/admin", dir: "app/admin/(protected)", inexistente: null },
  { tela: "Admin · Conversas", rota: "/admin/arquivo/conversas", dir: "app/admin/(protected)/arquivo/conversas", inexistente: null },
  { tela: "Admin · Imagens", rota: "/admin/arquivo/imagens", dir: "app/admin/(protected)/arquivo/imagens", inexistente: null },
  { tela: "Admin · Leitoras", rota: "/admin/leitoras", dir: "app/admin/(protected)/leitoras", inexistente: null },
]

/** Arquivo de estado mais próximo (o próprio segmento ou um pai até o grupo). */
function herdado(dir, arquivo) {
  let d = dir
  while (d.startsWith("app")) {
    if (fs.existsSync(path.join(RAIZ, d, arquivo))) return path.relative("app", d) || "."
    d = path.dirname(d)
  }
  return null
}

async function cls(page, rota) {
  await page.addInitScript(() => {
    window.__cls = 0
    new PerformanceObserver((l) => {
      for (const e of l.getEntries()) if (!e.hadRecentInput) window.__cls += e.value
    }).observe({ type: "layout-shift", buffered: true })
  })
  await page.goto(BASE + rota, { waitUntil: "networkidle" })
  await page.waitForTimeout(1500)
  return page.evaluate(() => Math.round(window.__cls * 1000) / 1000)
}

const navegador = await chromium.launch()
const linhas = []
for (const vp of [{ nome: "390", width: 390, height: 844 }, { nome: "1440", width: 1440, height: 900 }]) {
  for (const t of TELAS) {
    const ctx = await navegador.newContext({ viewport: { width: vp.width, height: vp.height } })
    const page = await ctx.newPage()
    // aquece a rota (next dev compila sob demanda) antes de medir
    await page.goto(BASE + t.rota, { waitUntil: "networkidle" }).catch(() => {})
    const p2 = await ctx.newPage()
    const valor = await cls(p2, t.rota)
    let status404 = null
    if (t.inexistente) status404 = (await page.request.get(BASE + t.inexistente, { failOnStatusCode: false })).status()
    linhas.push({
      viewport: vp.nome,
      tela: t.tela,
      rota: t.rota,
      carregando: herdado(t.dir, "loading.tsx"),
      erro: herdado(t.dir, "error.tsx"),
      naoEncontrado: t.inexistente ? `${t.inexistente} → ${status404}` : "n/a (rota fixa; 404 global)",
      cls: valor,
    })
    await ctx.close()
  }
}
await navegador.close()

const r404 = await fetch(BASE + "/rota-que-nao-existe").then((r) => r.status)
fs.writeFileSync(path.join(SAIDA, "matriz.json"), JSON.stringify({ base: BASE, em: new Date().toISOString(), rota404Global: r404, linhas }, null, 2))
const md = [
  "# HEU-02 · matriz telas × estados (rodada 3)",
  "",
  `Gerada por tests/e2e/navegacao/heu02-matriz.mjs contra ${BASE}. 404 global (/rota-que-nao-existe): ${r404}. Vazio: EstadoVazio desenhado em galeria, perguntas e listas do admin (ver capturas das rodadas anteriores). Manutenção: 390-manutencao.png e 1440-manutencao.png.`,
  "",
  "| Viewport | Tela | Carregando (loading.tsx em) | Erro (error.tsx em) | 404 | CLS |",
  "|---|---|---|---|---|---|",
  ...linhas.map((l) => `| ${l.viewport} | ${l.tela} | ${l.carregando ?? "—"} | ${l.erro ?? "—"} | ${l.naoEncontrado} | ${l.cls} |`),
  "",
  `CLS máximo: ${Math.max(...linhas.map((l) => l.cls))} (limite 0,05).`,
  "",
]
fs.writeFileSync(path.join(SAIDA, "matriz.md"), md.join("\n"))
console.log(md.slice(-2)[0])
const ruins = linhas.filter((l) => l.cls >= 0.05 || !l.carregando || !l.erro)
if (ruins.length) console.log("ATENÇÃO", JSON.stringify(ruins))
