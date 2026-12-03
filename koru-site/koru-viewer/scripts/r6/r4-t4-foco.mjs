// R6 revisor R4: T4 por Tab, onde fica o foco depois de Enter em "Ouvir".
import { chromium } from "playwright"
const base = process.env.BASE ?? "http://localhost:3000"
const b = await chromium.launch({ channel: "chrome" })
for (const w of [390, 1440]) {
  const p = await b.newPage({ viewport: { width: w, height: 844 } })
  await p.goto(base + "/livro/01", { waitUntil: "networkidle", timeout: 240000 }); await p.waitForTimeout(600)
  for (let i = 0; i < 26; i++) await p.keyboard.press("Tab")
  const antes = await p.evaluate(() => document.activeElement.getAttribute("aria-label"))
  await p.keyboard.press("Enter")
  for (const t of [100, 400, 1000, 2500]) { await p.waitForTimeout(t); console.log(w, antes, "+", t, await p.evaluate(() => { const e = document.activeElement; return e.tagName + "#" + e.id + " " + (e.getAttribute("aria-label") || "") + " tabindex=" + e.getAttribute("tabindex") + " scrollY=" + Math.round(scrollY) })) }
  await p.keyboard.press("Tab")
  console.log(w, "Tab seguinte:", await p.evaluate(() => { const e = document.activeElement; return e.tagName + " " + (e.getAttribute("aria-label") || e.textContent).trim().slice(0, 30) }))
  await p.screenshot({ path: `../ux/evidencias/R6/A11Y-12/t4-tab-${w}.png` })
  await p.close()
}
await b.close()
