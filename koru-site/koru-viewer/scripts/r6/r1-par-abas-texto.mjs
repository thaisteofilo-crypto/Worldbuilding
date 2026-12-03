// R6 · Revisor R1 · PAR-03: interativos visíveis no 1º viewport das abas Áudio e Divulgar do texto (/admin/texto/livro/01)
// e no 1º viewport depois de abrir uma etapa do plano em /admin. Uso: node scripts/r6/r1-par-abas-texto.mjs
import { chromium } from "playwright"
import fs from "node:fs"
import path from "node:path"
const R = path.resolve(process.cwd(), "../ux/evidencias/R6/PAR-03")
const b = await chromium.launch({ channel: "chrome" })
const contar = () => {
  const sel = "a[href], button, input:not([type=hidden]), select, textarea, summary, [role=button], [role=tab], [role=switch], [role=slider], [contenteditable=true], [tabindex]:not([tabindex='-1'])"
  const vis = (e) => { const r = e.getBoundingClientRect(); if (r.width < 2 || r.height < 2 || r.bottom <= 0 || r.top >= innerHeight) return false; for (let n = e; n && n !== document.body; n = n.parentElement) { const s = getComputedStyle(n); if (s.display === "none" || s.visibility === "hidden" || n.hasAttribute("inert")) return false } return true }
  const els = [...document.querySelectorAll(sel)].filter(vis).filter((e, i, a) => !a.some((o) => o !== e && o.contains(e) && !o.matches("summary")))
  return { n: els.length, prim: [...document.querySelectorAll("[data-variant=primaria]")].filter(vis).length, nomes: els.map((e) => (e.getAttribute("aria-label") || e.innerText || e.tagName).trim().replace(/\s+/g, " ").slice(0, 40)) }
}
const out = []
for (const [w, h] of [[390, 844], [1440, 900]]) {
  const p = await b.newPage({ viewport: { width: w, height: h } })
  for (const aba of ["Áudio", "Divulgar"]) {
    await p.goto("http://localhost:3000/admin/texto/livro/01", { waitUntil: "networkidle" })
    await p.waitForTimeout(800)
    await p.getByRole("tab", { name: aba, exact: true }).first().click()
    await p.waitForTimeout(1500)
    const c = await p.evaluate(contar)
    await p.screenshot({ path: path.join(R, `r1-texto-aba-${aba === "Áudio" ? "audio" : "divulgar"}-${w}.png`) })
    out.push({ largura: w, tela: "texto/livro/01 aba " + aba, ...c }); console.log(w, aba, c.n, "prim", c.prim, JSON.stringify(c.nomes))
  }
  await p.goto("http://localhost:3000/admin", { waitUntil: "networkidle" })
  await p.locator("details[data-grupo=livro] > summary").click()
  await p.locator("details[data-grupo=livro] > summary").scrollIntoViewIfNeeded()
  await p.evaluate(() => window.scrollBy(0, 0))
  const c = await p.evaluate(contar)
  await p.screenshot({ path: path.join(R, `r1-admin-livro-aberto-${w}.png`) })
  out.push({ largura: w, tela: "/admin com etapa Livro aberta", ...c }); console.log(w, "admin livro aberto", c.n, "prim", c.prim)
  await p.close()
}
fs.writeFileSync(path.join(R, "r1-abas-texto.json"), JSON.stringify({ data: new Date().toISOString(), rodada: "R6 rodada 1 · revisor R1", out }, null, 2))
await b.close()
