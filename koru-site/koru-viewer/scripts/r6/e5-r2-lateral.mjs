// R6 · E5 rodada 2: o que passa da largura a 320px (RESP-01), com e sem <details> abertos.
import { chromium } from "playwright"
const BASE = process.env.BASE ?? "http://localhost:3000"
const b = await chromium.launch({ channel: "chrome" })
const p = await (await b.newContext({ viewport: { width: 320, height: 700 } })).newPage()
for (const r of (process.argv[2] ?? "/admin/leitoras,/admin/leitoras/livro/01").split(",")) {
  for (const abrir of [false, true]) {
    await p.goto(BASE + r, { waitUntil: "networkidle" })
    if (abrir) await p.evaluate(() => document.querySelectorAll("main details").forEach((d) => (d.open = true)))
    await p.waitForTimeout(400)
    const m = await p.evaluate(() => ({
      sw: document.documentElement.scrollWidth,
      largos: [...document.querySelectorAll("body *")].filter((e) => e.getBoundingClientRect().right > innerWidth + 1 && !e.closest(".overflow-x-auto")).slice(0, 6).map((e) => `${e.tagName}.${String(e.className).slice(0, 50)} r=${Math.round(e.getBoundingClientRect().right)}`),
    }))
    console.log(r, abrir ? "abertos" : "fechados", JSON.stringify(m))
  }
}
await b.close()
