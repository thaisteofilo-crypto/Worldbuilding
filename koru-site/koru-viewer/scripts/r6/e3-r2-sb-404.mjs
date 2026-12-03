// R6 · E3 rodada 2: diz qual recurso dá 404 na doc Introdução/Decisões do Storybook.
import { chromium } from "playwright"
const b = await chromium.launch({ channel: "chrome" })
const ctx = await b.newContext()
ctx.on("response", (r) => r.status() >= 400 && console.log(r.status(), r.url()))
ctx.on("requestfailed", (r) => console.log("falhou", r.url()))
const p = await ctx.newPage()
p.on("console", (m) => m.type() === "error" && console.log("console:", m.text(), JSON.stringify(m.location())))
await p.goto("http://localhost:6006/iframe.html?id=introdu%C3%A7%C3%A3o--decisoes&viewMode=docs", { waitUntil: "networkidle" })
await p.waitForTimeout(3000)
await b.close()
