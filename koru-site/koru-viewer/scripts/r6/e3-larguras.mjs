// R6 E3 · RESP-01: rolagem horizontal nas telas da E3 em 320/390/768/1024/1440, e print do menu aberto a 390.
// Uso: MSYS_NO_PATHCONV=1 BASE=http://localhost:3000 OUT=<pasta> node scripts/r6/e3-larguras.mjs
import { chromium } from "playwright"
import path from "node:path"
const base = process.env.BASE ?? "http://localhost:3000"
const out = process.env.OUT ?? "."
const rotas = ["/", "/perguntas-ao-mundo", "/entrar", "/rota-que-nao-existe", "/manutencao"]
const b = await chromium.launch({ channel: "chrome" })
let falhas = 0
for (const w of [320, 390, 768, 1024, 1440]) {
  const p = await b.newPage({ viewport: { width: w, height: 900 } })
  for (const r of rotas) {
    await p.goto(base + r, { waitUntil: "load", timeout: 240000 })
    await p.waitForLoadState("networkidle", { timeout: 15000 }).catch(() => {})
    const x = await p.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)
    if (x > 0) falhas++
    console.log(w, r, "excesso horizontal", x)
  }
  if (w === 390) {
    await p.goto(base + "/", { waitUntil: "load" })
    await p.getByRole("button", { name: "Menu" }).click()
    await p.locator("[role=dialog]").waitFor()
    await p.waitForTimeout(700)
    await p.screenshot({ path: path.join(out, "menu-390-aberto.png") })
  }
  await p.close()
}
await b.close()
console.log("falhas", falhas)
