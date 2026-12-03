// R6 · E5 rodada 2: alturas reais dos blocos (para o esqueleto nas proporções reais, ADM-13/HEU-11).
// Uso: BASE=http://localhost:3000 node scripts/r6/e5-r2-blocos.mjs "/admin/leitoras,/admin/leitoras/livro/01" [--carregando]
import { chromium } from "playwright"
const BASE = process.env.BASE ?? "http://localhost:3000"
const rotas = (process.argv[2] ?? "/admin/leitoras").split(",")
const b = await chromium.launch({ channel: "chrome" })
for (const [w, h] of [[390, 844], [1440, 900]]) {
  const p = await (await b.newContext({ viewport: { width: w, height: h } })).newPage()
  for (const r of rotas) {
    await p.goto(BASE + r, { waitUntil: "networkidle" })
    await p.waitForTimeout(500)
    const m = await p.evaluate(() => {
      let c = document.querySelector("main h1").parentElement
      while (c && c.parentElement && !c.parentElement.className.includes("gap-8")) c = c.parentElement
      const cont = c.parentElement
      return [...cont.children].map((e) => `${e.tagName}.${(e.getAttribute("data-slot") || e.id || e.className).toString().slice(0, 30)}:${Math.round(e.getBoundingClientRect().height)}`)
    })
    console.log(`${r} @${w}`, m.join(" | "))
  }
}
await b.close()
