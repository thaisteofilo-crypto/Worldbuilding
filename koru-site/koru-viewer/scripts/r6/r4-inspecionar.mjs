// R6 revisor R4: inspeção pontual (screenshot + avaliação de expressão). Uso: node r4-inspecionar.mjs <rota> <largura> <saida.png> [expr-js]
import { chromium } from "playwright"
const [rota, w, out, expr] = process.argv.slice(2)
const b = await chromium.launch({ channel: "chrome" })
const p = await b.newPage({ viewport: { width: Number(w), height: Number(w) < 800 ? 844 : 900 } })
await p.goto((process.env.BASE ?? "http://localhost:3000") + rota, { waitUntil: "networkidle", timeout: 240000 })
await p.waitForTimeout(600)
if (expr) console.log(JSON.stringify(await p.evaluate(expr), null, 1))
if (out && out !== "-") await p.screenshot({ path: out, fullPage: process.env.FULL === "1" })
await b.close()
