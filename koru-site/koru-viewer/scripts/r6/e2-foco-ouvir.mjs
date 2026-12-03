// R6 rodada 2 (E2): onde fica o foco depois de Enter em "Ouvir" (A11Y-12), com o estado da caixa.
import { chromium } from "playwright"
const base = process.env.BASE ?? "http://localhost:3000"
const rota = process.argv[2] ?? "/livro/01"
const b = await chromium.launch({ channel: "chrome" })
const quem = () => { const e = document.activeElement; const c = document.querySelector('[data-slot="controles-leitura"]'); return `${e.tagName} "${(e.getAttribute("aria-label") || e.textContent || "").trim().slice(0, 40)}" caixaInert=${c?.inert} oculto=${c?.hasAttribute("data-oculto")} scrollY=${Math.round(scrollY)}` }
let falhas = 0
for (const w of [390, 1440]) {
  const p = await b.newPage({ viewport: { width: w, height: w === 390 ? 844 : 900 } })
  await p.goto(base + rota, { waitUntil: "networkidle", timeout: 240000 }); await p.waitForTimeout(600)
  let antes = ""
  for (let i = 0; i < 400; i++) { await p.keyboard.press("Tab"); antes = await p.evaluate(() => document.activeElement.getAttribute("aria-label") || ""); if (antes.startsWith("Ouvir ")) break }
  console.log(w, "antes:", await p.evaluate(quem))
  await p.keyboard.press("Enter")
  for (const t of [100, 400, 1000, 2500]) { await p.waitForTimeout(t); const q = await p.evaluate(quem); if (q.startsWith("BODY")) falhas++; console.log(w, "+", t, q) }
  await p.keyboard.press("Tab")
  console.log(w, "Tab seguinte:", await p.evaluate(quem))
  await p.close()
}
await b.close()
console.log(falhas ? `FALHA: foco no BODY em ${falhas} medidas` : "OK: foco nunca caiu no BODY")
