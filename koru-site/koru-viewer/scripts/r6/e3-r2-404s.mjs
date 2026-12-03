// R6 · E3 rodada 2: lista as respostas 4xx/5xx de uma rota (diagnóstico de console).
// Uso: MSYS_NO_PATHCONV=1 node scripts/r6/e3-r2-404s.mjs /rota 1440
import { chromium } from "playwright"
const [rota = "/", largura = "1440"] = process.argv.slice(2)
const b = await chromium.launch({ channel: "chrome" })
const p = await b.newPage({ viewport: { width: Number(largura), height: 900 } })
p.on("response", (r) => r.status() >= 400 && console.log(r.status(), r.url()))
await p.goto((process.env.BASE ?? "http://localhost:3000") + rota, { waitUntil: "networkidle" })
await p.waitForTimeout(1500)
await b.close()
