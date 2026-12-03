// R6 · Revisor HIE-02: vãos dentro e entre os grupos do menu (sheet, 390) e da home (cartões), por getBoundingClientRect.
import { chromium } from "playwright"
const b = await chromium.launch({ channel: "chrome" })
const p = await (await b.newContext({ viewport: { width: 390, height: 844 } })).newPage()
await p.goto("http://localhost:3000/", { waitUntil: "networkidle" }); await p.waitForTimeout(2500)
for (let i = 0; i < 3 && !(await p.locator("[role=dialog]").count()); i++) { await p.getByRole("button", { name: "Menu" }).click(); await p.waitForTimeout(1200) }
const r = await p.evaluate(() => {
  const d = document.querySelector("[role=dialog]")
  const tx = [...d.querySelectorAll("*")].filter((e) => [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim()) && e.checkVisibility())
  return tx.map((e) => { const r = e.getBoundingClientRect(); return `${Math.round(r.top)}-${Math.round(r.bottom)} ${e.tagName} ${e.textContent.trim().slice(0, 30)}` })
})
console.log(r.join("\n"))
await b.close()
