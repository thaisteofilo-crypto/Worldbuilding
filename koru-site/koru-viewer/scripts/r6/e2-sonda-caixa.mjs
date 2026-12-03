// R6 rodada 2 (E2): recorte da caixa de controles e do botão Ouvir (UI-01).
import { chromium } from "playwright"
const base = process.env.BASE ?? "http://localhost:3000"
const b = await chromium.launch({ channel: "chrome" })
for (const w of [390, 1440]) {
  const p = await b.newPage({ viewport: { width: w, height: w === 390 ? 844 : 900 }, deviceScaleFactor: 2 })
  await p.goto(base + "/livro/01", { waitUntil: "networkidle", timeout: 240000 }); await p.waitForTimeout(800)
  const c = p.locator('[data-slot="controles-leitura"]')
  console.log(w, await c.evaluate((e) => [...e.querySelectorAll("button")].map((x) => `${x.getAttribute("aria-label")} ${Math.round(x.getBoundingClientRect().width)} [${x.innerText}] ${x.className.slice(-60)}`).join("\n")))
  await c.screenshot({ path: `../ux/evidencias/R6/UI-01/e2-caixa-${w}.png` })
  await p.close()
}
await b.close()
