// R6 E1: print do 1º viewport da ficha de personagem e da página de leitura (HIE-03) a 390 e 1440.
// Uso: MSYS_NO_PATHCONV=1 node scripts/r6/e1-capturas-ficha.mjs
import { chromium } from "playwright"
import fs from "node:fs"
const out = "../ux/evidencias/R6/TIP-05/primeiro-viewport"
fs.mkdirSync(out, { recursive: true })
const b = await chromium.launch({ channel: "chrome" })
for (const [w, h] of [[390, 844], [1440, 900]]) {
  const p = await b.newPage({ viewport: { width: w, height: h } })
  for (const [nome, u] of [["ficha-temiku", "/personagens/temiku"], ["ficha-oruku", "/personagens/oruku"], ["biblia-regras", "/biblia/parte-06"], ["livro-epilogo", "/livro/epilogo"]]) {
    await p.goto("http://localhost:3000" + u, { waitUntil: "networkidle" })
    await p.waitForTimeout(500)
    await p.screenshot({ path: `${out}/${nome}-${w}.png` })
  }
  // fim do texto (FLX-01)
  await p.goto("http://localhost:3000/biblia/glossario-de-lugares", { waitUntil: "networkidle" })
  await p.locator('[data-slot="fim-de-texto"]').scrollIntoViewIfNeeded()
  await p.waitForTimeout(500)
  await p.locator('[data-slot="fim-de-texto"]').screenshot({ path: `${out}/fim-biblia-${w}.png` })
}
await b.close()
console.log("ok", out)
