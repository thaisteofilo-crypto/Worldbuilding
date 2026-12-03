// R6 · E3 rodada 2: mede as telas do E3 no 1º viewport (390×844 e 1440×900).
// Uso: MSYS_NO_PATHCONV=1 BASE=http://localhost:3000 node scripts/r6/e3-r2-medir.mjs [rotas,separadas,por,vírgula]
// Saída: koru-site/ux/evidencias/R6/E3/r2/<tela>-<largura>.png e medidas.json
// Mede, por tela e largura:
//  - níveis de ênfase (mesma regra do revisor HIE: tamanhos de <main> no 1º viewport agrupados quando a razão < 1,2×,
//    fora de fixos e da barra do site com y < 64);
//  - interativos visíveis do cabeçalho (PAR-02) e hrefs repetidos entre interativos visíveis (PAR-04);
//  - alvos < 44px (RESP-02) entre interativos visíveis;
//  - tamanhos de texto distintos na página inteira (TIP-01, união por viewport);
//  - erros de console e pageerror (BP-01).
import { chromium } from "playwright"
import fs from "node:fs"
import path from "node:path"

const BASE = process.env.BASE ?? "http://localhost:3000"
const DIR = path.resolve(process.cwd(), "../ux/evidencias/R6/E3/r2")
fs.mkdirSync(DIR, { recursive: true })

const PADRAO = [
  "/", "/mundo", "/personagens/amara", "/perguntas-ao-mundo", "/perguntas-ao-mundo/exemplo-luz", "/entrar",
  "/rota-que-nao-existe", "/personagens/nao-existe", "/perguntas-ao-mundo/nao-existe", "/manutencao", "/contos/amara", "/livro/01",
]
const ROTAS = process.argv[2] ? process.argv[2].split(",") : PADRAO
const nome = (r) => (r === "/" ? "home" : r.replace(/^\//, "").replace(/[/?=&#]+/g, "_"))

function medir() {
  const VW = innerWidth, VH = innerHeight
  const vis = (el) => {
    if (!el.checkVisibility?.({ opacityProperty: true, visibilityProperty: true })) return false
    if (el.closest("[inert],[aria-hidden=true]")) return false
    const r = el.getBoundingClientRect()
    if (r.width < 2 || r.height < 2) return false
    const cs = getComputedStyle(el)
    if (cs.clip === "rect(0px, 0px, 0px, 0px)" || cs.clipPath === "inset(50%)") return false
    return true
  }
  const noVp = (r) => r.bottom > 0 && r.top < VH && r.right > 0 && r.left < VW
  const proprio = (el) => [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim().length > 0)
  const fixo = (el) => { let e = el; while (e && e !== document.body) { const p = getComputedStyle(e).position; if (p === "fixed" || p === "sticky") return true; e = e.parentElement } return false }
  const main = document.querySelector("main") || document.body
  const tamanhosVp = []
  const tamanhosPagina = new Set()
  for (const el of document.body.querySelectorAll("*")) {
    if (["SCRIPT", "STYLE", "NOSCRIPT", "TEMPLATE"].includes(el.tagName)) continue
    if (!proprio(el) || !vis(el)) continue
    const cs = getComputedStyle(el)
    const fs = Math.round(parseFloat(cs.fontSize))
    tamanhosPagina.add(fs)
    const r = el.getBoundingClientRect()
    if (!noVp(r)) continue
    const cromo = !!el.closest("header,nav,[role=banner],[role=navigation],footer")
    if (fixo(el) || (cromo && r.top < 64)) continue
    if (!main.contains(el)) continue
    tamanhosVp.push({ fs, txt: el.textContent.trim().slice(0, 40), top: Math.round(r.top) })
  }
  const u = [...new Set(tamanhosVp.map((t) => t.fs))].sort((a, b) => b - a)
  const faixas = []
  for (const f of u) { const l = faixas[faixas.length - 1]; if (l && l[0] / f < 1.2) l.push(f); else faixas.push([f]) }
  const focal = [...tamanhosVp].sort((a, b) => b.fs - a.fs || a.top - b.top)[0] ?? null

  const interativos = [...document.querySelectorAll("a[href],button,input,select,textarea,[role=button],[tabindex='0']")]
    .filter((el) => vis(el) && noVp(el.getBoundingClientRect()))
  const header = document.querySelector("[data-slot=site-header]")
  const doCabecalho = header ? interativos.filter((el) => header.contains(el)).map((el) => (el.getAttribute("aria-label") || el.textContent.trim()).slice(0, 20)) : []
  const porHref = {}
  for (const el of interativos) {
    if (el.tagName !== "A") continue
    const h = new URL(el.href, location.href)
    const k = h.pathname + h.hash
    ;(porHref[k] ??= []).push(el.textContent.trim().replace(/\s+/g, " ").slice(0, 30))
  }
  const repetidos = Object.fromEntries(Object.entries(porHref).filter(([, v]) => v.length > 1))
  const pequenos = interativos
    .map((el) => ({ el, r: el.getBoundingClientRect() }))
    .filter(({ el, r }) => (r.width < 43.5 || r.height < 43.5) && !el.closest("p,li.prose,[data-slot=leitura-corpo]") && el.tagName !== "INPUT")
    .map(({ el, r }) => `${(el.getAttribute("aria-label") || el.textContent.trim()).slice(0, 24)} ${r.width.toFixed(1)}x${r.height.toFixed(1)}`)
  return {
    niveis: faixas.length,
    faixas: faixas.map((f) => f.join("/")).join(" | "),
    focal: focal && `${focal.fs}px "${focal.txt}" y=${focal.top}`,
    cabecalho: doCabecalho,
    repetidos,
    pequenos,
    tamanhosPagina: [...tamanhosPagina].sort((a, b) => a - b),
  }
}

const b = await chromium.launch({ channel: "chrome" })
const saida = {}
for (const [w, h] of [[390, 844], [1440, 900]]) {
  const ctx = await b.newContext({ viewport: { width: w, height: h } })
  const p = await ctx.newPage()
  const erros = []
  p.on("console", (m) => m.type() === "error" && erros.push(m.text().slice(0, 160)))
  p.on("pageerror", (e) => erros.push("pageerror " + e.message.slice(0, 160)))
  for (const r of ROTAS) {
    erros.length = 0
    let status = 0
    let m = null
    // Outros agentes editam ao mesmo tempo: um 500 de HMR ganha até 2 novas tentativas.
    for (let t = 0; t < 3 && !m; t++) {
      erros.length = 0
      try {
        const resp = await p.goto(BASE + r, { waitUntil: "networkidle", timeout: 90000 })
        status = resp?.status() ?? 0
        await p.waitForTimeout(800)
        if (status >= 500 && t < 2) continue
        m = await p.evaluate(medir)
      } catch (e) { erros.push("tentativa " + e.message.slice(0, 80)); await p.waitForTimeout(1500) }
    }
    if (!m) { console.log(`${nome(r)}-${w}	falhou`); continue }
    await p.screenshot({ path: path.join(DIR, `${nome(r)}-${w}.png`) })
    saida[`${nome(r)}-${w}`] = { status, ...m, erros: [...erros] }
    console.log(`${nome(r)}-${w}\t${status}\tníveis ${m.niveis} (${m.faixas})\tcab ${m.cabecalho.length} [${m.cabecalho.join(", ")}]\trep ${JSON.stringify(m.repetidos)}\tpeq ${JSON.stringify(m.pequenos)}\terros ${erros.length}`)
  }
  await ctx.close()
}
await b.close()
fs.writeFileSync(path.join(DIR, "medidas.json"), JSON.stringify(saida, null, 2))
