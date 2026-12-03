// R6 revisor R4: o link "Pular para o texto" fica visível ao receber foco? (captura + elementFromPoint)
import { chromium } from "playwright"
const base = process.env.BASE ?? "http://localhost:3000"
const b = await chromium.launch({ channel: "chrome" })
for (const [w, r] of [[390, "/livro/01"], [1440, "/"], [1440, "/admin"], [390, "/admin"]]) {
  const p = await b.newPage({ viewport: { width: w, height: 844 } })
  await p.goto(base + r, { waitUntil: "networkidle", timeout: 240000 }); await p.waitForTimeout(500)
  await p.keyboard.press("Tab"); await p.waitForTimeout(300)
  const info = await p.evaluate(() => { const e = document.activeElement; const rr = e.getBoundingClientRect(); const top = document.elementFromPoint(rr.left + rr.width / 2, rr.top + rr.height / 2); return { nome: e.textContent.trim(), rect: [rr.x, rr.y, rr.width, rr.height].map(Math.round), z: getComputedStyle(e).zIndex, pos: getComputedStyle(e).position, noTopo: top === e || e.contains(top), topo: top?.tagName + "." + String(top?.className).slice(0, 40) } })
  console.log(w, r, JSON.stringify(info))
  await p.screenshot({ path: `../ux/evidencias/R6/A11Y-12/pular-foco-${w}${r.replace(/\//g, "_")}.png`, clip: { x: 0, y: 0, width: w, height: 120 } })
  await p.close()
}
await b.close()
