// R6 revisor R4: menu do celular, abrir com Enter, fechar com Esc, onde fica o foco.
import { chromium } from "playwright"
const base = process.env.BASE ?? "http://localhost:3000"
const b = await chromium.launch({ channel: "chrome" })
for (const rota of ["/", "/livro/01", "/mundo"]) {
  const p = await b.newPage({ viewport: { width: 390, height: 844 } })
  await p.goto(base + rota, { waitUntil: "networkidle", timeout: 240000 }); await p.waitForTimeout(800)
  const loc = p.getByRole("button", { name: "Menu", exact: true })
  console.log(rota, "botões Menu:", await loc.count())
  await loc.first().focus(); await p.keyboard.press("Enter"); await p.waitForTimeout(900)
  console.log(" dialog aberto:", await p.locator("[role=dialog]:visible").count(), "ativo:", await p.evaluate(() => document.activeElement?.textContent?.trim().slice(0, 20)))
  await p.keyboard.press("Escape"); await p.waitForTimeout(1000)
  console.log(" após Esc dialog:", await p.locator("[role=dialog]:visible").count(), "ativo:", await p.evaluate(() => { const e = document.activeElement; return e.tagName + " " + (e.getAttribute("aria-label") || e.textContent).trim().slice(0, 30) + " expanded=" + e.getAttribute("aria-expanded") }), "Menu visível:", await loc.first().isVisible().catch(() => "x"))
  await p.screenshot({ path: `../ux/evidencias/R6/A11Y-12/menu-apos-esc-390${rota.replace(/\//g, "_")}.png` })
  await p.close()
}
await b.close()
