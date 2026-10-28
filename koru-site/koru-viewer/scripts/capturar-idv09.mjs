/*
 * IDV-09 · capturas dos 8 pares nas larguras das referências
 * (ux/switch-lit-shots: 1440×900 e 390×844 @2x) e prancha lado a lado.
 *   node scripts/capturar-idv09.mjs [baseURL]
 * Saída: ux/evidencias/IDV-09/korú-*.png e par-*.png (Korú | switch-lit).
 */
import fs from "node:fs"
import path from "node:path"
import { chromium } from "@playwright/test"

const BASE = process.argv[2] ?? "http://localhost:3200"
const raiz = path.resolve(import.meta.dirname, "../..")
const EV = path.join(raiz, "ux/evidencias/IDV-09")
const REF = path.join(raiz, "ux/switch-lit-shots")
fs.mkdirSync(EV, { recursive: true })

const D = { viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 }
const M = { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true }

async function voltarUmPouco(p, y) {
  await p.evaluate((y) => window.scrollTo(0, y), y)
  await p.waitForTimeout(400)
  await p.evaluate(() => window.scrollBy(0, -120))
  await p.waitForTimeout(400)
}

const PARES = [
  { id: "home-desktop", ctx: D, url: "/", ref: "library-desktop.png" },
  { id: "home-mobile", ctx: M, url: "/", ref: "library-mobile.png" },
  {
    id: "linha-hover", ctx: D, url: "/", ref: "library-row-hover.png",
    acao: async (p) => {
      const l = p.locator("main ol li a").first()
      await l.scrollIntoViewIfNeeded()
      await p.evaluate(() => window.scrollBy(0, -200))
      await l.hover()
    },
  },
  {
    id: "card-hover", ctx: D, url: "/", ref: "library-card-hover.png",
    acao: async (p) => {
      const c = p.locator("main a:has(img)").nth(1)
      await c.scrollIntoViewIfNeeded()
      await c.hover()
    },
  },
  // Leitura: desce e volta um pouco, como a leitora faz (LEI-06: a interface
  // some ao descer e volta com 1 gesto para cima). A referência mostra o
  // cabeçalho à vista; comparar o estado de repouso, não o meio do gesto.
  { id: "leitura-desktop", ctx: D, url: "/contos/amara", ref: "story-desktop-reading.png", acao: async (p) => voltarUmPouco(p, 1000) },
  { id: "leitura-mobile", ctx: M, url: "/contos/amara", ref: "story-mobile-reading.png", acao: async (p) => voltarUmPouco(p, 1300) },
  {
    id: "sumario-mobile", ctx: M, url: "/contos/amara", ref: "story-mobile-toc-open.png",
    acao: async (p) => {
      await p.evaluate(() => window.scrollTo(0, 600))
      const b = p.locator("[data-slot=abrir-sumario]:visible").first()
      await b.click({ timeout: 30_000 })
      await p.getByRole("dialog", { name: /Sumário/ }).waitFor({ state: "visible", timeout: 60_000 })
    },
  },
  {
    // A referência abre o menu numa página do menu (Library): aqui, Contos.
    id: "menu-mobile", ctx: M, url: "/contos/amara", ref: "nav-mobile-open.png",
    acao: async (p) => {
      await p.getByRole("button", { name: /menu/i }).first().click({ timeout: 30_000 })
      await p.getByRole("dialog").first().waitFor({ state: "visible", timeout: 30_000 })
    },
  },
  {
    id: "fim-desktop", ctx: D, url: "/contos/amara", ref: "story-end-desktop.png",
    acao: async (p) => p.evaluate(() => window.scrollTo(0, document.body.scrollHeight)),
  },
]

const so = process.argv[3]?.split(",")
const browser = await chromium.launch()
const resultado = []
for (const par of PARES.filter((x) => !so || so.includes(x.id))) {
  const ctx = await browser.newContext({ ...par.ctx, reducedMotion: "reduce", locale: "pt-BR" })
  const p = await ctx.newPage()
  const arq = path.join(EV, `korú-${par.id}.png`)
  try {
    await p.goto(BASE + par.url, { waitUntil: "networkidle", timeout: 120_000 })
    if (par.acao) await par.acao(p)
    await p.waitForTimeout(700)
    await p.screenshot({ path: arq })
    // prancha: Korú à esquerda, referência à direita, mesma altura
    const ref = fs.readFileSync(path.join(REF, par.ref)).toString("base64")
    const kor = fs.readFileSync(arq).toString("base64")
    const pr = await browser.newPage({ viewport: { width: 1600, height: 900 } })
    await pr.setContent(
      `<body style="margin:0;background:#888;display:flex;gap:8px;font:14px sans-serif">` +
        `<figure style="margin:0;flex:1"><img style="width:100%" src="data:image/png;base64,${kor}"><figcaption>Korú · ${par.id}</figcaption></figure>` +
        `<figure style="margin:0;flex:1"><img style="width:100%" src="data:image/png;base64,${ref}"><figcaption>switch-lit · ${par.ref}</figcaption></figure></body>`
    )
    await pr.screenshot({ path: path.join(EV, `par-${par.id}.png`), fullPage: true })
    await pr.close()
    resultado.push({ par: par.id, ok: true })
  } catch (e) {
    resultado.push({ par: par.id, ok: false, erro: String(e).slice(0, 200) })
  }
  await ctx.close()
}
await browser.close()
const arqRes = path.join(EV, "capturas-r3.json")
let antes = []
try {
  antes = JSON.parse(fs.readFileSync(arqRes, "utf8")).resultado.filter((r) => !resultado.some((n) => n.par === r.par))
} catch {}
fs.writeFileSync(arqRes, JSON.stringify({ gerado_em: new Date().toISOString(), base: BASE, resultado: [...antes, ...resultado] }, null, 2))
console.log(resultado.map((r) => `${r.par}:${r.ok ? "ok" : "FALHA " + r.erro}`).join("\n"))
