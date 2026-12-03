// R6 · Revisor R1 · PAR-05: com o cromo recolhido (depois de rolar para baixo), um toque no texto o traz de volta?
// E ao reabrir uma leitura com posição salva, os controles aparecem sem rolar? 390×844 (toque) e 1440×900 (clique).
import { chromium } from "playwright"
import fs from "node:fs"
import path from "node:path"
const R = path.resolve(process.cwd(), "../ux/evidencias/R6/PAR-05")
const b = await chromium.launch({ channel: "chrome" })
const estado = () => {
  const c = document.querySelector("[data-slot=controles-leitura]")
  const hd = document.querySelector("header")
  const v = (e) => { if (!e) return null; const r = e.getBoundingClientRect(); const s = getComputedStyle(e); return r.bottom > 0 && r.top < innerHeight && s.visibility !== "hidden" && Number(s.opacity) > 0.1 && !e.closest("[inert]") }
  return { controles: v(c), cabecalho: v(hd), y: Math.round(scrollY) }
}
const out = []
for (const [w, h] of [[390, 844], [1440, 900]]) {
  const movel = w < 768
  const ctx = await b.newContext({ viewport: { width: w, height: h }, hasTouch: movel, isMobile: movel })
  const p = await ctx.newPage()
  await p.goto("http://localhost:3000/contos/amara", { waitUntil: "networkidle" })
  await p.waitForTimeout(800)
  for (let i = 0; i < 10; i++) { await p.mouse.wheel(0, 300); await p.waitForTimeout(100) }
  await p.waitForTimeout(1000)
  const recolhido = await p.evaluate(estado)
  const alvo = p.locator("main p").nth(12)
  const box = await alvo.boundingBox()
  if (movel) await p.touchscreen.tap(w / 2, h / 2); else await p.mouse.click(w / 2, h / 2)
  await p.waitForTimeout(900)
  const aposToque = await p.evaluate(estado)
  await p.screenshot({ path: path.join(R, `r1-apos-toque-${w}.png`) })
  // reabre com posição salva
  await p.goto("http://localhost:3000/", { waitUntil: "networkidle" })
  await p.goto("http://localhost:3000/contos/amara", { waitUntil: "networkidle" })
  await p.waitForTimeout(1500)
  const reaberto = await p.evaluate(estado)
  await p.screenshot({ path: path.join(R, `r1-reaberto-com-posicao-${w}.png`) })
  out.push({ largura: w, recolhido, aposToque, reaberto, box: !!box })
  console.log(w, JSON.stringify({ recolhido, aposToque, reaberto }))
  await ctx.close()
}
fs.writeFileSync(path.join(R, "r1-cromo-toque.json"), JSON.stringify({ data: new Date().toISOString(), rodada: "R6 rodada 1 · revisor R1", out }, null, 2))
await b.close()
