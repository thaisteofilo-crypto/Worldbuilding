// R6 revisor R4: lista os controles interativos (nome acessível, papel, aria-haspopup/expanded) por rota e largura.
// Uso: BASE=http://localhost:3000 node scripts/r6/r4-sonda-controles.mjs /,/livro/01,/admin
import { chromium } from "playwright"
const base = process.env.BASE ?? "http://localhost:3000"
const rotas = (process.argv[2] ?? "/").split(",")
const b = await chromium.launch({ channel: "chrome" })
for (const [w, h] of [[390, 844], [1440, 900]]) {
  const ctx = await b.newContext({ viewport: { width: w, height: h } })
  const p = await ctx.newPage()
  for (const r of rotas) {
    await p.goto(base + r, { waitUntil: "networkidle", timeout: 240000 }).catch(() => {})
    await p.waitForTimeout(500)
    const itens = await p.$$eval("button, [role=button], a[href], input, select, textarea, [role=tab], [role=switch]", (els) =>
      els.filter((e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 }).map((e) => {
        const r = e.getBoundingClientRect()
        return `${e.tagName.toLowerCase()}${e.getAttribute("aria-haspopup") ? "[popup=" + e.getAttribute("aria-haspopup") + "]" : ""} "${(e.getAttribute("aria-label") || e.textContent || e.getAttribute("placeholder") || "").trim().replace(/\s+/g, " ").slice(0, 40)}" ${Math.round(r.width)}x${Math.round(r.height)}`
      }))
    console.log(`\n### ${w} ${r} (${itens.length})`)
    console.log(itens.join("\n"))
  }
  await ctx.close()
}
await b.close()
