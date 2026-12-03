// R6 revisor R4: no editor (/admin/texto/novo, 1440), o botão "Inserir na linha" fica sob o cabeçalho quando recebe foco por Tab?
import { chromium } from "playwright"
const b = await chromium.launch({ channel: "chrome" })
const p = await b.newPage({ viewport: { width: 1440, height: 900 } })
await p.goto((process.env.BASE ?? "http://localhost:3000") + "/admin/texto/novo", { waitUntil: "networkidle", timeout: 240000 }); await p.waitForTimeout(600)
for (let i = 0; i < 60; i++) {
  await p.keyboard.press("Tab")
  const s = await p.evaluate(() => { const e = document.activeElement; const n = (e.getAttribute("aria-label") || e.textContent || "").trim(); if (!/Inserir na linha/.test(n)) return null; const r = e.getBoundingClientRect(); const t = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return { n, rect: [r.x, r.y, r.width, r.height].map(Math.round), topo: t === e || e.contains(t), quem: t?.tagName + "." + String(t?.className).slice(0, 40) } })
  if (s) { console.log(JSON.stringify(s)); await p.screenshot({ path: "../ux/evidencias/R6/A11Y-12/inserir-linha-1440.png", clip: { x: 0, y: 0, width: 1440, height: 200 } }); break }
}
await b.close()
