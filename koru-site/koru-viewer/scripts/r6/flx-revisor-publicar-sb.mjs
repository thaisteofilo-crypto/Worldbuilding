// R6 revisor R7 (FLX-02): no Storybook, toca Publicar → Publicar agora e registra se o passo do Substack aparece.
import { chromium } from "playwright"
import path from "node:path"
const SB = process.env.SB ?? "http://localhost:6006"
const OUT = path.resolve("../ux/evidencias/R6/FLX-02")
const b = await chromium.launch({ channel: "chrome" })
for (const [w, h] of [[390, 844], [1440, 900]]) {
  const p = await b.newPage({ viewport: { width: w, height: h } })
  const erros = []; p.on("pageerror", (e) => erros.push(e.message.slice(0, 200)))
  await p.goto(`${SB}/iframe.html?id=admin-publicarcontrole--com-passo-substack&viewMode=story`, { waitUntil: "networkidle" })
  await p.waitForTimeout(800)
  await p.getByRole("button", { name: "Publicar", exact: true }).click()
  await p.waitForTimeout(600)
  const botoes = await p.locator("[role=dialog] button").allInnerTexts()
  const agora = p.locator("[role=dialog] button", { hasText: /Publicar agora/ }).first()
  if (await agora.count()) { await agora.click(); await p.waitForTimeout(1500) }
  await p.screenshot({ path: path.join(OUT, `sb-publicar-depois-${w}.png`) })
  const txt = await p.evaluate(() => (document.querySelector("[role=dialog]")?.innerText ?? "").replace(/\n+/g, " | "))
  console.log(w, "botoes:", botoes.join(" / "), "\n  depois:", txt.slice(0, 700), "\n  erros:", erros)
  await p.close()
}
await b.close()
