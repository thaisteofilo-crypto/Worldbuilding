// R6 · Revisor HIE: prints e medidas de hierarquia em menus, sheets e telas de estado (HIE-01/03), 390 e 1440.
// Uso: MSYS_NO_PATHCONV=1 node scripts/r6/revisor-hie-overlays.mjs
// Saída: koru-site/ux/evidencias/R6/HIE-01/shots/ov-*.png e HIE-01/overlays-hie.json
import { chromium } from "playwright"
import fs from "node:fs"
import path from "node:path"

const BASE = process.env.BASE ?? "http://localhost:3000"
const SB = process.env.SB ?? "http://localhost:6006"
const DIR = path.resolve(process.cwd(), "../ux/evidencias/R6/HIE-01")
const SHOTS = path.join(DIR, "shots")
fs.mkdirSync(SHOTS, { recursive: true })

function medirDialogo() {
  const dlg = [...document.querySelectorAll('[role="dialog"],[role="alertdialog"],[data-slot="sheet-content"],[role="menu"]')].filter((d) => d.checkVisibility?.() && d.getBoundingClientRect().width > 10).pop()
  const raiz = dlg || document.querySelector("main") || document.body
  const vis = (el) => el.checkVisibility?.({ opacityProperty: true, visibilityProperty: true }) && el.getBoundingClientRect().width > 2 && el.getBoundingClientRect().height > 2
  const txt = []
  for (const el of raiz.querySelectorAll("*")) {
    if (![...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim())) continue
    if (!vis(el)) continue
    const r = el.getBoundingClientRect(); if (r.top > innerHeight || r.bottom < 0) continue
    const cs = getComputedStyle(el)
    txt.push({ top: Math.round(r.top), fs: Math.round(parseFloat(cs.fontSize)), fw: Number(cs.fontWeight), caps: cs.textTransform === "uppercase", t: el.textContent.trim().replace(/\s+/g, " ").slice(0, 60) })
  }
  const u = [...new Set(txt.map((x) => x.fs))].sort((a, b) => b - a); const faixas = []
  for (const f of u) { const l = faixas[faixas.length - 1]; if (l && l[0] / f < 1.2) l.push(f); else faixas.push([f]) }
  const titulo = raiz.querySelector("h1,h2,[data-slot=sheet-title]")
  const focal = [...txt].sort((a, b) => b.fs - a.fs || a.top - b.top)[0]
  const itens = [...raiz.querySelectorAll("a[href],button,[role=menuitem],[role=option]")].filter(vis).length
  return { temDialogo: !!dlg, rotulo: dlg?.getAttribute("aria-label") || (dlg?.getAttribute("aria-labelledby") && document.getElementById(dlg.getAttribute("aria-labelledby"))?.textContent) || "", titulo: titulo?.textContent.trim().slice(0, 60) || null, focal, faixas: faixas.map((f) => f.join("/")), nFaixas: faixas.length, interativos: itens, textos: txt.slice(0, 40).map((x) => `${x.top}\t${x.fs}${x.fw >= 600 ? "b" : ""}${x.caps ? "C" : ""}\t${x.t}`) }
}

const casos = [
  { n: "menu", url: "/", acao: async (p) => { await p.getByRole("button", { name: /menu/i }).first().click() } },
  { n: "menu-leitura", url: "/contos/amara", acao: async (p) => { await p.getByRole("button", { name: /^menu|abrir menu/i }).first().click() } },
  { n: "sumario", url: "/livro/01", acao: async (p) => { await p.getByRole("button", { name: /sumário/i }).first().click() } },
  { n: "sumario-biblia", url: "/biblia/parte-01", acao: async (p) => { await p.getByRole("button", { name: /sumário/i }).first().click() } },
  { n: "ajuste-texto", url: "/livro/01", acao: async (p) => { await p.getByRole("button", { name: /tamanho|letra|^aa$/i }).first().click() } },
  { n: "glossario", url: "/livro/01", acao: async (p) => { await p.locator("main [data-slot*=glossario], main button:has-text('Temiku')").first().click() } },
  { n: "chat", url: "/", acao: async (p) => { await p.getByRole("button", { name: /convers|pergunt|chat/i }).last().click() } },
  { n: "pergunta-id", url: "/perguntas-ao-mundo", acao: async (p) => {
      await p.getByRole("button", { name: /De onde vem a luz/i }).first().click(); await p.waitForTimeout(400)
      const l = p.getByRole("link", { name: /conversa inteira/i }).first()
      if (await l.count()) { await l.click(); await p.waitForLoadState("networkidle") }
    } },
]

const b = await chromium.launch({ channel: "chrome" })
const saida = { data: new Date().toISOString(), rodada: "R6-1", casos: {} }
for (const [w, h] of [[390, 844], [1440, 900]]) {
  const ctx = await b.newContext({ viewport: { width: w, height: h } })
  const p = await ctx.newPage()
  for (const c of casos) {
    const k = `ov-${c.n}-${w}`
    try {
      await p.goto(BASE + c.url, { waitUntil: "networkidle", timeout: 90000 }); await p.waitForTimeout(700)
      await c.acao(p); await p.waitForTimeout(900)
      await p.screenshot({ path: path.join(SHOTS, k + ".png") })
      saida.casos[k] = { url: p.url(), ...(await p.evaluate(medirDialogo)) }
    } catch (e) { saida.casos[k] = { erro: String(e).split("\n")[0].slice(0, 200) } }
    console.log(k, JSON.stringify({ d: saida.casos[k].temDialogo, t: saida.casos[k].titulo, f: saida.casos[k].faixas, i: saida.casos[k].interativos, e: saida.casos[k].erro, u: saida.casos[k].url }))
  }
  // Storybook: telas de erro (não há rota que force o erro em dev)
  for (const id of ["leitura-erroleitura--padrao", "lore-erromundo--biblia", "busca-buscasheet--aberto"]) {
    const k = `ov-sb-${id}-${w}`
    try {
      await p.goto(`${SB}/iframe.html?id=${id}&viewMode=story`, { waitUntil: "networkidle", timeout: 90000 }); await p.waitForTimeout(1200)
      await p.screenshot({ path: path.join(SHOTS, k + ".png") })
      saida.casos[k] = await p.evaluate(medirDialogo)
    } catch (e) { saida.casos[k] = { erro: String(e).split("\n")[0].slice(0, 200) } }
    console.log(k, JSON.stringify({ f: saida.casos[k].faixas, e: saida.casos[k].erro }))
  }
  await ctx.close()
}
await b.close()
fs.writeFileSync(path.join(DIR, "overlays-hie.json"), JSON.stringify(saida, null, 1))
