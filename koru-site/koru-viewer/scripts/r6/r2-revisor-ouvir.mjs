// R6 · Revisor R2: CTL-02 estado anunciado do "Ouvir" (tocando/pausado) e salto de layout ao aplicar a escala salva.
import { chromium } from "playwright"
const base = process.env.BASE ?? "http://localhost:3000"
const b = await chromium.launch({ channel: "chrome", args: ["--autoplay-policy=no-user-gesture-required"] })
for (const [w, h] of [[390, 844], [1440, 900]]) {
  const ctx = await b.newContext({ viewport: { width: w, height: h } })
  const p = await ctx.newPage()
  await p.goto(base + "/livro/01", { waitUntil: "networkidle" }); await p.waitForTimeout(500)
  const ler = () => p.evaluate(() => { const bt = document.querySelector("[data-controle=ouvir]"); return { label: bt.getAttribute("aria-label"), texto: bt.textContent.trim(), status: document.querySelector("[data-slot=estado-audio]").textContent, w: Math.round(bt.getBoundingClientRect().width), caixaW: Math.round(document.querySelector("[data-slot=controles-leitura]").getBoundingClientRect().width) } })
  const a = await ler()
  await p.click("[data-controle=ouvir]"); await p.waitForTimeout(2500)
  const bb = await ler()
  await p.click("[data-controle=ouvir]"); await p.waitForTimeout(800)
  const c = await ler()
  console.log(w, JSON.stringify({ antes: a, tocando: bb, pausado: c }))
  // salto: escala salva 135% medida a cada quadro desde o primeiro parágrafo
  const ctx2 = await b.newContext({ viewport: { width: w, height: h } })
  await ctx2.addInitScript(() => { try { localStorage.setItem("koru:texto", "4") } catch {} ; window.__cls = 0; new PerformanceObserver((l) => { for (const e of l.getEntries()) if (!e.hadRecentInput) window.__cls += e.value }).observe({ type: "layout-shift", buffered: true }) })
  const p2 = await ctx2.newPage()
  await p2.goto(base + "/livro/02", { waitUntil: "networkidle" }); await p2.waitForTimeout(1500)
  console.log(w, "CLS com escala salva 135%:", await p2.evaluate(() => window.__cls.toFixed(4)))
  const ctx3 = await b.newContext({ viewport: { width: w, height: h } })
  await ctx3.addInitScript(() => { window.__cls = 0; new PerformanceObserver((l) => { for (const e of l.getEntries()) if (!e.hadRecentInput) window.__cls += e.value }).observe({ type: "layout-shift", buffered: true }) })
  const p3 = await ctx3.newPage()
  await p3.goto(base + "/livro/02", { waitUntil: "networkidle" }); await p3.waitForTimeout(1500)
  console.log(w, "CLS sem preferência:", await p3.evaluate(() => window.__cls.toFixed(4)))
  await ctx.close(); await ctx2.close(); await ctx3.close()
}
await b.close()
