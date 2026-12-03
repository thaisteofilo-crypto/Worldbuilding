// R6 integrador: HTML do servidor (sem JS) de um seletor. Uso: node scripts/r6/integrador-html-servidor.mjs /rota "seletor"
import { chromium } from "playwright"
const base = process.env.BASE ?? "http://localhost:3000"
const b = await chromium.launch({ channel: "chrome" })
const ctx = await b.newContext({ javaScriptEnabled: false })
const p = await ctx.newPage()
await p.goto(base + process.argv[2], { waitUntil: "load", timeout: 120000 })
console.log(await p.$$eval(process.argv[3], (els) => els.map((e) => e.outerHTML).join("\n----\n")))
await b.close()
