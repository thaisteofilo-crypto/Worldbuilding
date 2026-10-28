import { chromium } from "playwright"
const [,, out, ...rotas] = process.argv
const b = await chromium.launch()
for (const w of [390, 1280]) {
  const p = await b.newPage({ viewport: { width: w, height: 900 } })
  for (const r of rotas) {
    await p.goto("http://localhost:3200" + r, { waitUntil: "networkidle", timeout: 90000 })
    await p.waitForTimeout(800)
    await p.screenshot({ path: `${out}-${w}${r.replace(/\//g, "_")}.png`, fullPage: false })
  }
  await p.close()
}
await b.close()
