// R6 E3: sonda rápida de uma rota (erros de console e um seletor). Uso: node scripts/r6/e3-sonda.mjs /rota "seletor"
import { chromium } from "playwright"
const base = process.env.BASE ?? "http://localhost:3000"
const b = await chromium.launch({ channel: "chrome" })
const p = await b.newPage({ viewport: { width: Number(process.env.W ?? 1440), height: 900 } })
const erros = []
p.on("console", (m) => (m.type() === "error" || m.type() === "warning") && erros.push(m.type() + ": " + m.text().slice(0, 300)))
p.on("pageerror", (e) => erros.push("pageerror: " + e.message.slice(0, 300)))
await p.goto(base + process.argv[2], { waitUntil: "networkidle", timeout: 90000 })
await p.waitForTimeout(800)
if (process.argv[3]) console.log(await p.$$eval(process.argv[3], (els) => els.map((e) => e.outerHTML.slice(0, 400))))
console.log(erros.join("\n"))
await b.close()
