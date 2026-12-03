// R6 integrador: mostra a mensagem completa de erro de hidratação de uma rota. Uso: node scripts/r6/integrador-hidratacao.mjs /rota
import { chromium } from "playwright"
const base = process.env.BASE ?? "http://localhost:3000"
const b = await chromium.launch({ channel: "chrome" })
const p = await b.newPage({ viewport: { width: Number(process.env.W ?? 1440), height: 900 } })
p.on("pageerror", (e) => console.log("PAGEERROR", e.message))
p.on("console", (m) => m.type() === "error" && console.log("CONSOLE", m.text()))
await p.goto(base + process.argv[2], { waitUntil: "networkidle", timeout: 120000 })
await p.waitForTimeout(1000)
await b.close()
