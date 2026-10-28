import { chromium } from "playwright"
const b = await chromium.launch()
const out = {}
for (const w of [390, 1280]) {
  const p = await b.newPage({ viewport: { width: w, height: 900 } })
  for (const r of ["/", "/mundo", "/livro/01"]) {
    await p.goto("http://localhost:3200" + r, { waitUntil: "load", timeout: 90000 })
    await p.evaluate(async () => { for (const i of document.querySelectorAll('[data-slot=grafismo] img')) { i.loading = "eager"; await i.decode().catch(() => {}) } })
    out[`${w}${r}`] = await p.evaluate(() => [...document.querySelectorAll('[data-slot=grafismo]')].map(g => {
      const a = g.parentElement.getBoundingClientRect(), s = g.getBoundingClientRect(), i = g.querySelector('img').getBoundingClientRect()
      const cs = getComputedStyle(g.parentElement)
      return { pai: [Math.round(a.width), Math.round(a.height)], folga: Math.round(Math.max(Math.abs(i.left-a.left), Math.abs(i.right-a.right), Math.abs(i.top-a.top), Math.abs(i.bottom-a.bottom))), padding: getComputedStyle(g).padding, borda: cs.borderTopWidth }
    }))
    await p.screenshot({ path: `C:/Users/THAIS TEOFILO/Desktop/Worldbuilding - Korú/koru-site/ux/evidencias/IDV-visual-c1/depois-${w}${r.replace(/\//g, "_")}.png` })
  }
  await p.close()
}
await b.close()
console.log(JSON.stringify(out))
