// R6 revisor R4 (RESP-02): medida da coluna (caracteres por linha, 10 parágrafos via Range.getClientRects),
// distância dos controles de leitura até a coluna de texto, e menor corpo de letra visível (nada exige zoom em 390).
// Uso: BASE=http://localhost:3000 node scripts/r6/r4-medida-controles.mjs
import { chromium } from "playwright"
import { writeFileSync } from "node:fs"
const base = process.env.BASE ?? "http://localhost:3000"
const rotas = ["/livro/01", "/contos/amara", "/biblia/parte-01", "/mundo"]
const b = await chromium.launch({ channel: "chrome" })
const res = []
for (const w of [390, 768, 1024, 1280, 1440, 1920]) {
  const p = await b.newPage({ viewport: { width: w, height: w < 800 ? 844 : 900 } })
  for (const r of rotas) {
    await p.goto(base + r, { waitUntil: "load", timeout: 240000 }); await p.waitForLoadState("networkidle", { timeout: 15000 }).catch(() => {}); await p.waitForTimeout(500)
    const m = await p.evaluate(() => {
      const ps = [...document.querySelectorAll("main p")].filter((x) => x.textContent.trim().length > 200 && x.checkVisibility()).slice(0, 10)
      const cpl = ps.map((p) => {
        const rg = document.createRange(); rg.selectNodeContents(p)
        const rects = [...rg.getClientRects()]
        const linhas = new Set(rects.map((r) => Math.round(r.top))).size
        const n = p.textContent.replace(/\s+/g, " ").trim().length
        return Math.round(n / Math.max(1, linhas - 0.5))
      })
      const col = ps[0]?.getBoundingClientRect()
      const ctrls = [...document.querySelectorAll("button")].filter((x) => /^(Sumário|Tamanho da letra e outras ações)$/.test(x.getAttribute("aria-label") || x.textContent.trim()) && x.checkVisibility()).map((x) => x.getBoundingClientRect())
      let dist = null
      if (col && ctrls.length) {
        const c = ctrls[0]
        const dx = c.left > col.right ? c.left - col.right : col.left > c.right ? col.left - c.right : 0
        dist = { dx: Math.round(dx), ctrlX: Math.round(c.left), colX: [Math.round(col.left), Math.round(col.right)], ctrlY: Math.round(c.top) }
      }
      let minFs = 99, minEl = ""
      for (const e of document.querySelectorAll("body *")) { if (!e.checkVisibility() || e.closest("nextjs-portal, .sr-only")) continue; if (![...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim())) continue; const f = parseFloat(getComputedStyle(e).fontSize); if (f < minFs) { minFs = f; minEl = e.tagName + " " + e.textContent.trim().slice(0, 30) } }
      return { cpl, cplMin: Math.min(...cpl), cplMax: Math.max(...cpl), colW: col ? Math.round(col.width) : null, dist, minFs, minEl }
    })
    res.push({ w, rota: r, ...m })
    console.log(w, r, "cpl", m.cplMin + "-" + m.cplMax, "col", m.colW, "ctrl", JSON.stringify(m.dist), "minFs", m.minFs, m.minEl)
  }
  await p.close()
}
await b.close()
writeFileSync("../ux/evidencias/R6/RESP-02/medida-controles.json", JSON.stringify({ data: new Date().toISOString(), rodada: "R6 revisor R4", res }, null, 1))
