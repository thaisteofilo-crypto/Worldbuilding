// R6 revisor R4: onde o foco cai depois de Esc nos overlays que não devolveram ao gatilho.
import { chromium } from "playwright"
const base = process.env.BASE ?? "http://localhost:3000"
const casos = [[390, "/", "Menu"], [1440, "/livro/01", "Menu"], [390, "/livro/01", "termo:Temiku"], [1440, "/", "Conversar com a história"], [390, "/personagens/temiku", "Conversar com a história"], [1440, "/admin/texto/livro/01", "Mais ferramentas"], [390, "/admin/texto/livro/01", "Mais ferramentas"]]
const b = await chromium.launch({ channel: "chrome" })
for (const [w, rota, gat] of casos) {
  const p = await b.newPage({ viewport: { width: w, height: 844 } })
  await p.goto(base + rota, { waitUntil: "networkidle", timeout: 240000 }); await p.waitForTimeout(600)
  const loc = gat.startsWith("termo:") ? p.locator("main button[aria-haspopup]", { hasText: gat.slice(6) }).first() : p.getByRole("button", { name: gat, exact: true }).first()
  await loc.focus(); await p.keyboard.press("Enter"); await p.waitForTimeout(900)
  await p.keyboard.press("Escape"); await p.waitForTimeout(900)
  const ae = await p.evaluate(() => { const e = document.activeElement; return e ? `${e.tagName} "${(e.getAttribute("aria-label") || e.textContent || "").trim().slice(0, 40)}" ${e.getAttribute("aria-expanded") ?? ""}` : null })
  const mesmo = await loc.evaluate((e) => e === document.activeElement).catch(() => "gatilho sumiu")
  console.log(w, rota, gat, "=> foco em", ae, "| é o gatilho:", mesmo)
  await p.close()
}
await b.close()
