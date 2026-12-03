// R6 · Revisor R2: print do 1º viewport de rotas passadas em ROTAS (vírgula), 390 e 1440.
import { chromium } from "playwright"
const base = process.env.BASE ?? "http://localhost:3000"
const out = process.env.OUT ?? "../ux/evidencias/R6/R2-revisao"
const rotas = (process.env.ROTAS ?? "/biblia/parte-02").split(",")
const b = await chromium.launch({ channel: "chrome" })
for (const [w, h] of [[390, 844], [1440, 900]]) {
  const p = await b.newPage({ viewport: { width: w, height: h } })
  for (const r of rotas) {
    await p.goto(base + r, { waitUntil: "networkidle" }); await p.waitForTimeout(600)
    if (process.env.ROLAR) await p.evaluate((y) => window.scrollTo(0, y), Number(process.env.ROLAR))
    await p.waitForTimeout(300)
    await p.screenshot({ path: `${out}/${r.replace(/\//g, "_")}${process.env.ROLAR ? "-rolado" : ""}-${w}.png` })
  }
  await p.close()
}
await b.close()
