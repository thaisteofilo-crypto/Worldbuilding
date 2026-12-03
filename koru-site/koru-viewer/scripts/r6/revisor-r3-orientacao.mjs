// R6 · Revisor R3 (rodada 1): HEU-13 — orientação da leitora. Prints do topo e do meio das leituras,
// e o menu aberto no celular (item atual marcado?).
// Uso: BASE=http://localhost:3000 node scripts/r6/revisor-r3-orientacao.mjs
import { chromium } from "playwright"
import fs from "node:fs"
import path from "node:path"

const BASE = process.env.BASE ?? "http://localhost:3000"
const DIR = path.resolve(process.cwd(), "../ux/evidencias/R6/R3-revisor")
fs.mkdirSync(DIR, { recursive: true })
const ROTAS = ["/livro/01", "/contos/amara", "/biblia/manifesto", "/biblia/parte-01", "/mundo", "/personagens/temiku", "/perguntas-ao-mundo/exemplo-luz"]
const nome = (r) => "orient-" + r.replace(/^\//, "").replace(/[/?=&]+/g, "-")
const browser = await chromium.launch({ channel: "chrome" })
const out = []
for (const [w, h] of [[390, 844], [1440, 900]]) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, reducedMotion: "reduce" })
  for (const rota of ROTAS) {
    const p = await ctx.newPage()
    await p.goto(BASE + rota, { waitUntil: "networkidle" })
    await p.waitForTimeout(500)
    const topo = await p.evaluate(() => ({
      header: Boolean([...document.querySelectorAll("header")].find((x) => x.getBoundingClientRect().height > 10)),
      navVisivel: [...document.querySelectorAll("nav a, header a, header button")].filter((a) => { const b = a.getBoundingClientRect(); return b.width > 2 && b.top < 120 && b.bottom > 0 }).map((a) => (a.getAttribute("aria-label") || a.textContent).trim().slice(0, 25) + (a.getAttribute("aria-current") ? "*" : "")),
    }))
    await p.screenshot({ path: path.join(DIR, `${nome(rota)}-topo-${w}.png`) })
    await p.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight * 0.45))
    await p.waitForTimeout(600)
    await p.screenshot({ path: path.join(DIR, `${nome(rota)}-meio-${w}.png`) })
    const meio = await p.evaluate(() => {
      const h1 = document.querySelector("h1")
      const r = h1?.getBoundingClientRect()
      const visiveis = [...document.querySelectorAll("a, button")].filter((a) => { const b = a.getBoundingClientRect(); return b.width > 2 && b.height > 2 && b.bottom > 0 && b.top < innerHeight && !a.closest("[inert],[aria-hidden='true']") && getComputedStyle(a).visibility !== "hidden" })
      const fixos = visiveis.filter((el) => { let n = el; while (n && n !== document.body) { const pos = getComputedStyle(n).position; if (pos === "fixed" || pos === "sticky") return true; n = n.parentElement } return false })
      return { h1Visivel: r ? r.bottom > 0 && r.top < innerHeight : false, fixos: fixos.map((a) => (a.getAttribute("aria-label") || a.textContent).trim().replace(/\s+/g, " ").slice(0, 40)) }
    })
    // menu aberto no celular
    let menu = null
    if (w === 390) {
      await p.evaluate(() => window.scrollTo(0, 0))
      await p.waitForTimeout(300)
      const b = p.getByRole("button", { name: /^Menu/ }).first()
      if (await b.isVisible().catch(() => false)) {
        await b.click()
        await p.waitForTimeout(600)
        menu = await p.evaluate(() => {
          const d = document.querySelector("[role='dialog']")
          return d ? [...d.querySelectorAll("a")].map((a) => a.textContent.trim().slice(0, 25) + (a.getAttribute("aria-current") ? "*" : "")) : null
        })
        await p.screenshot({ path: path.join(DIR, `${nome(rota)}-menu-${w}.png`) })
      } else menu = "sem botão Menu visível no topo"
    }
    out.push({ largura: w, rota, topo, meio, menu })
    console.log(w, rota, JSON.stringify({ topo, meio, menu }))
    await p.close()
  }
  await ctx.close()
}
await browser.close()
fs.writeFileSync(path.join(DIR, "orientacao.json"), JSON.stringify({ data: new Date().toISOString(), rodada: "R6 revisor R3 r1", out }, null, 1))
