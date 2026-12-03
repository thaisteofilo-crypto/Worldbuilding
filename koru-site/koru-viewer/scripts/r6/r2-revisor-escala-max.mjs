// R6 · Revisor R2: TIP-02 sob o tamanho de letra máximo (A+ 135%, preferência salva). Uso: BASE=... OUT=... node scripts/r6/r2-revisor-escala-max.mjs
import { chromium } from "playwright"
import fs from "node:fs"
const base = process.env.BASE ?? "http://localhost:3000"
const out = process.env.OUT ?? "../ux/evidencias/R6/R2-revisao"
const b = await chromium.launch({ channel: "chrome" })
const res = {}
for (const esc of ["0", "1", "4"]) for (const [w, h] of [[390, 844], [1440, 900]]) {
  const ctx = await b.newContext({ viewport: { width: w, height: h } })
  await ctx.addInitScript((v) => { try { localStorage.setItem("koru:texto", v) } catch {} }, esc)
  const p = await ctx.newPage()
  for (const u of ["/contos/amara", "/biblia/parte-01", "/mundo", "/livro/01"]) {
    await p.goto(base + u, { waitUntil: "networkidle" }); await p.waitForTimeout(600)
    res[`${u}@${w}@idx${esc}`] = await p.evaluate(() => {
      const v = (e) => e && e.getBoundingClientRect().height > 0
      const f = (s) => { const e = [...document.querySelectorAll(s)].find(v); return e ? `${getComputedStyle(e).fontSize}/${getComputedStyle(e).fontWeight}` : null }
      return { h1: f("main h1"), lede: f("[data-slot=lede]"), h2: f("[data-slot=leitura-corpo] h2"), h3: f("[data-slot=leitura-corpo] h3"), p: f("[data-slot=leitura-corpo] p"), rotulo: f("[data-slot=rotulo-obra]") }
    })
  }
  await ctx.close()
}
fs.writeFileSync(out + "/escala-max.json", JSON.stringify(res, null, 1))
for (const [k, v] of Object.entries(res)) console.log(k, JSON.stringify(v))
await b.close()
