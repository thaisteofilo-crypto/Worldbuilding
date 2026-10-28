import { chromium } from "@playwright/test"
const b = await chromium.launch()
for (const [w, rota] of [[1440, "/mundo"], [1440, "/contos"], [390, "/mundo"], [390, "/livro/01"]]) {
  const p = await b.newPage({ viewport: { width: w, height: 844 }, hasTouch: w < 768, isMobile: w < 768 })
  await p.goto("http://localhost:3200" + rota, { waitUntil: "networkidle" })
  const h = await p.evaluate(() => { const h = document.querySelector("header[data-slot=site-header]"); return { modo: h?.dataset.modo, links: [...h.querySelectorAll("a")].map(a => a.textContent.trim() + (a.getAttribute("aria-current") ? "*" : "")), btn: [...h.querySelectorAll("button")].map(b => b.getAttribute("aria-label") || b.textContent.trim()) } })
  let menu = null
  const g = p.locator("header button[aria-haspopup=dialog]")
  if (await g.count() && await g.isVisible()) { await g.click(); const d = p.getByRole("dialog", { name: "Menu" }); await d.waitFor(); menu = await d.evaluate(d => ({ grupos: [...d.querySelectorAll("nav [role=group]")].map(g => g.getAttribute("aria-label") || g.getAttribute("aria-labelledby")), itens: [...d.querySelectorAll("nav a")].map(a => a.textContent.trim() + (a.getAttribute("aria-current") ? "*" : "")), combo: !!d.querySelector("[role=combobox]") })) }
  console.log(w, rota, JSON.stringify(h), JSON.stringify(menu))
}
await b.close()
