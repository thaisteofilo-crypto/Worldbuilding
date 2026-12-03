// R6 · Revisor R1 · PAR-06: print e estrutura do seletor de obra em /admin/conexoes (34 obras) e do sumário do livro.
import { chromium } from "playwright"
import path from "node:path"
const R = path.resolve(process.cwd(), "../ux/evidencias/R6/PAR-06")
const b = await chromium.launch({ channel: "chrome" })
for (const w of [390, 1440]) {
  const p = await b.newPage({ viewport: { width: w, height: w < 768 ? 844 : 900 } })
  await p.goto("http://localhost:3000/admin/conexoes", { waitUntil: "networkidle" })
  const el = p.locator("[data-slot=escolher-obra]")
  await el.scrollIntoViewIfNeeded()
  const info = await el.evaluate((e) => ({ aberto: e.tagName + (e.hasAttribute("open") ? "[open]" : ""), html: e.outerHTML.replace(/class="[^"]*"/g, "").replace(/<svg.*?<\/svg>/g, "").slice(0, 1500) }))
  console.log(w, JSON.stringify(info).slice(0, 1600))
  await el.screenshot({ path: path.join(R, `r1-escolher-obra-elemento-${w}.png`) })
  await p.close()
}
await b.close()
