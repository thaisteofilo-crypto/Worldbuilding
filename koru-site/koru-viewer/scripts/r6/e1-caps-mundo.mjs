// R6 · E1: lista os textos em caixa alta visíveis dentro de <main> (TIP-01/HIE-01).
import { chromium } from "playwright"
const b = await chromium.launch({ channel: "chrome" })
const p = await (await b.newContext({ viewport: { width: 1440, height: 900 } })).newPage()
for (const r of (process.argv[2] ?? "/mundo").split(",")) {
  await p.goto((process.env.BASE ?? "http://localhost:3000") + r, { waitUntil: "networkidle" })
  console.log(r, await p.evaluate(() => [...document.querySelectorAll("main *")].filter((e) => e.children.length === 0 && e.textContent.trim() && getComputedStyle(e).textTransform === "uppercase" && e.getBoundingClientRect().width > 0).map((e) => e.outerHTML.slice(0, 200))))
}
await b.close()
