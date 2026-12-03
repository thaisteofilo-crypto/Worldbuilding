// R6 revisor R7 (FLX-01): o destino da ação primária da home (/mundo), primeiro viewport, 390 e 1440.
import { chromium } from "playwright"
import path from "node:path"
const OUT = path.resolve("../ux/evidencias/R6/FLX-01")
const b = await chromium.launch({ channel: "chrome" })
for (const [w, h] of [[390, 844], [1440, 900]]) {
  const p = await b.newPage({ viewport: { width: w, height: h } })
  await p.goto("http://localhost:3000/mundo", { waitUntil: "networkidle" })
  await p.waitForTimeout(800)
  await p.screenshot({ path: path.join(OUT, `mundo-${w}-1viewport.png`) })
  console.log(w, await p.evaluate(() => document.querySelector("main").innerText.split("\n").filter(Boolean).slice(0, 10).join(" | ")))
  await p.close()
}
await b.close()
