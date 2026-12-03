// R6 · E5 rodada 2: mede Leitoras, detalhe da obra e Conexões (PAR-03, PAR-04, ADM-11, HIE-01/02/03, RESP-01/02, TIP-01).
// Uso: MSYS_NO_PATHCONV=1 BASE=http://localhost:3000 node scripts/r6/e5-r2-medir.mjs [rotas,separadas,por,vírgula]
// Saída: koru-site/ux/evidencias/R6/E5-R2/medidas.json e prints do 1º viewport (390×844, 1440×900).
import { chromium } from "playwright"
import fs from "node:fs"
import path from "node:path"

const BASE = process.env.BASE ?? "http://localhost:3000"
const DIR = path.resolve(process.cwd(), "../ux/evidencias/R6/E5-R2")
fs.mkdirSync(DIR, { recursive: true })
const ROTAS = (process.argv[2] ??
  "/admin/leitoras,/admin/leitoras?periodo=30d,/admin/leitoras?periodo=hoje,/admin/leitoras/livro/01,/admin/leitoras/contos/amara,/admin/leitoras/livro/03?periodo=7d,/admin/conexoes,/admin/conexoes?obra=contos/amara"
).split(",")
const LARGURAS = (process.env.LARGURAS ?? "390x844,1440x900").split(",").map((s) => s.split("x").map(Number))
const nome = (r) => r.replace(/^\//, "").replace(/[/?=&]+/g, "_")

function medir() {
  const VW = innerWidth, VH = innerHeight
  const vis = (el) => {
    if (el.checkVisibility && !el.checkVisibility({ opacityProperty: true, visibilityProperty: true })) return false
    const r = el.getBoundingClientRect()
    if (r.width < 2 || r.height < 2) return false
    let n = el
    while (n && n !== document.body) {
      const s = getComputedStyle(n)
      if (s.display === "none" || s.visibility === "hidden" || Number(s.opacity) < 0.05) return false
      if (n.getAttribute("aria-hidden") === "true") return false
      n = n.parentElement
    }
    return true
  }
  const noVp = (r) => r.bottom > 0 && r.top < VH && r.right > 0 && r.left < VW
  const SEL = "a[href], button, input:not([type=hidden]), select, textarea, summary, [role=button], [role=link], [role=tab], [role=menuitem], [role=radio], [tabindex]:not([tabindex='-1'])"
  const inter = [...document.querySelectorAll(SEL)].filter((el) => vis(el))
  const noViewport = inter.filter((el) => noVp(el.getBoundingClientRect()))
  // radios de um Segmented contam um a um (como o revisor contou: 3 de período)
  const interativos = noViewport.map((el) => (el.innerText || el.getAttribute("aria-label") || "").trim().replace(/\s+/g, " ").slice(0, 40))
  const primarias = [...document.querySelectorAll("[data-variant=primaria]")].filter(vis).map((e) => e.innerText.trim().slice(0, 50))
  const pequenos = inter
    .map((el) => ({ el, r: el.getBoundingClientRect() }))
    .filter(({ el, r }) => (r.width < 44 || r.height < 44) && !el.closest("p,li p,td,blockquote"))
    .map(({ el, r }) => `${(el.innerText || el.getAttribute("aria-label") || el.tagName).trim().slice(0, 30)} ${r.width.toFixed(1)}x${r.height.toFixed(1)}`)
  // tamanhos de texto no 1º viewport, dentro de <main> e fora de header/nav
  const main = document.querySelector("main") || document.body
  const temTexto = (el) => [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim())
  const textos = []
  for (const el of main.querySelectorAll("*")) {
    if (!temTexto(el) || !vis(el) || el.closest("header,nav,[role=menu]")) continue
    const r = el.getBoundingClientRect()
    if (r.width <= 2) continue
    const cs = getComputedStyle(el)
    if (cs.clip === "rect(0px, 0px, 0px, 0px)") continue
    textos.push({ el, r, fs: Math.round(parseFloat(cs.fontSize)), lh: parseFloat(cs.lineHeight) || parseFloat(cs.fontSize) * 1.4, txt: el.textContent.trim().replace(/\s+/g, " ") })
  }
  const tamanhos1vp = [...new Set(textos.filter((t) => noVp(t.r)).map((t) => t.fs))].sort((a, b) => b - a)
  const tamanhosPagina = [...new Set(textos.map((t) => t.fs))].sort((a, b) => b - a)
  // caracteres por linha (blocos com ≥ 2 linhas), página inteira
  const cpl = textos
    .filter((t) => ["P", "LI", "DD", "BLOCKQUOTE", "SPAN", "DT", "DIV"].includes(t.el.tagName))
    .map((t) => ({ txt: t.txt.slice(0, 50), linhas: Math.round(t.r.height / t.lh), n: t.txt.length }))
    .filter((t) => t.linhas >= 2)
    .map((t) => ({ ...t, cpl: Math.round(t.n / t.linhas) }))
    .filter((t) => t.cpl > 70)
  // ordem visual × DOM (textos do main)
  const seq = textos.filter((t) => noVp(t.r))
  const inversoes = []
  for (let i = 1; i < seq.length; i++) {
    const a = seq[i - 1].r, b = seq[i].r
    const mesmaLinha = Math.abs(a.top - b.top) < Math.max(a.height, b.height)
    if (!mesmaLinha && b.bottom <= a.top + 2 && b.left < a.right + 400) inversoes.push(`${seq[i - 1].txt.slice(0, 25)} → ${seq[i].txt.slice(0, 25)}`)
  }
  // cortes (line-clamp / overflow)
  const cortados = [...main.querySelectorAll("*")].filter((el) => vis(el) && temTexto(el) && el.scrollHeight > el.clientHeight + 2 && getComputedStyle(el).overflow === "hidden").map((e) => e.textContent.trim().slice(0, 40))
  // agrupamento: vãos entre filhos diretos do contêiner da página e dentro de cada seção
  const pagina = main.querySelector(":scope > div > div") || main
  const blocos = (el) => [...el.children].filter((c) => vis(c) && !["absolute", "fixed"].includes(getComputedStyle(c).position))
  const vaos = (cs) => { const g = []; for (let i = 1; i < cs.length; i++) g.push(Math.round(cs[i].getBoundingClientRect().top - cs[i - 1].getBoundingClientRect().bottom)); return g }
  const filhosPag = blocos(pagina)
  const agrup = { contem: pagina.className.slice(0, 50), entre: vaos(filhosPag), dentro: filhosPag.map((f) => vaos(blocos(f))) }
  // linhas de lista visíveis (li) com altura < 48
  const linhasBaixas = [...main.querySelectorAll("li")].filter((li) => vis(li) && li.getBoundingClientRect().height < 48 && !li.closest("ul.list-disc,ol.list-decimal")).map((li) => `${li.textContent.trim().slice(0, 30)} ${Math.round(li.getBoundingClientRect().height)}`)
  const h1 = document.querySelector("main h1")
  const acimaH1 = h1 ? textos.filter((t) => noVp(t.r) && t.r.bottom <= h1.getBoundingClientRect().top + 2).map((t) => t.txt.slice(0, 30)) : []
  return {
    rolagemLateral: document.documentElement.scrollWidth > VW,
    nInterativos: interativos.length, interativos, primarias, pequenos, tamanhos1vp, tamanhosPagina, cpl, inversoes, cortados, agrup, linhasBaixas, acimaH1,
    altura: document.documentElement.scrollHeight,
  }
}

const b = await chromium.launch({ channel: "chrome" })
const saida = {}
for (const [w, h] of LARGURAS) {
  const ctx = await b.newContext({ viewport: { width: w, height: h } })
  const p = await ctx.newPage()
  for (const r of ROTAS) {
    const erros = []
    const on = (m) => m.type() === "error" && erros.push(m.text().slice(0, 160))
    p.on("console", on)
    const resp = await p.goto(BASE + r, { waitUntil: "networkidle", timeout: 120000 }).catch(() => null)
    await p.waitForTimeout(800)
    // ABRIR=1: abre todos os <details> antes de medir (texto dos canais, legenda, tabelas)
    if (process.env.ABRIR) {
      await p.evaluate(() => document.querySelectorAll("main details").forEach((d) => (d.open = true)))
      await p.waitForTimeout(500)
    }
    const m = await p.evaluate(medir)
    await p.screenshot({ path: path.join(DIR, `${nome(r)}-${w}.png`) })
    p.off("console", on)
    saida[`${r} @${w}`] = { status: resp?.status() ?? "erro", erros, ...m }
    console.log(`${r} @${w}: ${resp?.status()} int=${m.nInterativos} prim=${m.primarias.length} tam1vp=${m.tamanhos1vp} tamPag=${m.tamanhosPagina} cpl>70=${m.cpl.length} inv=${m.inversoes.length} cort=${m.cortados.length} peq=${m.pequenos.length} baixas=${m.linhasBaixas.length} lat=${m.rolagemLateral} erros=${erros.length} acimaH1=${m.acimaH1.length}`)
  }
  await ctx.close()
}
fs.writeFileSync(path.join(DIR, "medidas.json"), JSON.stringify(saida, null, 2))
await b.close()
