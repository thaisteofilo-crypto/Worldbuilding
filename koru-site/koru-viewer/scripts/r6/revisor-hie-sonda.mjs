// R6 · Revisor HIE: lista os botões visíveis (nome acessível) de uma rota, para achar gatilhos de menu/chat.
import { chromium } from "playwright"
const b = await chromium.launch({ channel: "chrome" })
for (const w of [390, 1440]) {
  const p = await (await b.newContext({ viewport: { width: w, height: 900 } })).newPage()
  await p.goto("http://localhost:3000" + (process.argv[2] ?? "/"), { waitUntil: "networkidle" }); await p.waitForTimeout(800)
  console.log(w, await p.evaluate(() => [...document.querySelectorAll("button,[role=button]")].filter((e) => e.checkVisibility()).map((e) => (e.getAttribute("aria-label") || e.textContent.trim()).slice(0, 40) + (e.getAttribute("aria-haspopup") ? "[popup]" : "")).join(" | ")))
}
await b.close()
