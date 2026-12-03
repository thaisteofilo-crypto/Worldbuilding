// R6 rodada 2 (E2): rolar para baixo pela leitora recolhe o cromo (PAR-05), depois de abrir na posição salva.
import { chromium } from "playwright"
const base = process.env.BASE ?? "http://localhost:3000"
const b = await chromium.launch({ channel: "chrome" })
const est = (p) => p.evaluate(() => ({ y: Math.round(scrollY), oculto: document.documentElement.hasAttribute("data-cromo-oculto"), header: document.querySelector('[data-slot="site-header"]')?.hasAttribute("data-oculto") }))
let falhas = 0
for (const w of [390, 1440]) {
  for (const rota of ["/contos/amara#p-40", "/contos/amara"]) {
    const p = await b.newPage({ viewport: { width: w, height: w === 390 ? 844 : 900 } })
    await p.goto(base + rota, { waitUntil: "networkidle", timeout: 240000 }); await p.waitForTimeout(2000)
    const a = await est(p)
    await p.mouse.move(w / 2, 400)
    for (let i = 0; i < 4; i++) { await p.mouse.wheel(0, 250); await p.waitForTimeout(120) }
    await p.waitForTimeout(600)
    const d = await est(p)
    for (let i = 0; i < 3; i++) { await p.mouse.wheel(0, -200); await p.waitForTimeout(120) }
    await p.waitForTimeout(600)
    const s = await est(p)
    const ok = !a.oculto && d.oculto && d.header && !s.oculto
    if (!ok) falhas++
    console.log(w, rota, "abrir", JSON.stringify(a), "desce", JSON.stringify(d), "sobe", JSON.stringify(s), ok ? "OK" : "FALHA")
    await p.close()
  }
}
await b.close()
console.log(falhas ? `FALHAS: ${falhas}` : "OK")
