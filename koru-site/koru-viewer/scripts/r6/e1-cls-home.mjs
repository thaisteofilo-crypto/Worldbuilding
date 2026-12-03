// R6 BP-03: CLS da home a 390 e 1440 (os tokens gerais de texto mudaram nesta rodada).
import { chromium } from "playwright"
const b = await chromium.launch({ channel: "chrome" })
for (const [w, h] of [[390, 844], [1440, 900]]) {
  const p = await b.newPage({ viewport: { width: w, height: h } })
  await p.addInitScript(() => { window.__cls = 0; new PerformanceObserver((l) => { for (const e of l.getEntries()) if (!e.hadRecentInput) window.__cls += e.value }).observe({ type: "layout-shift", buffered: true }) })
  await p.goto((process.env.BASE ?? "http://localhost:3000") + "/", { waitUntil: "networkidle" })
  await p.waitForTimeout(1500)
  console.log(`home@${w} CLS ${(await p.evaluate(() => window.__cls)).toFixed(4)}`)
}
await b.close()
