// R6 revisor R5 (BP-01 console.error / BP-03 CLS). Uso: BASE=... node scripts/r6/r5-console-cls.mjs "/a,/b" [cls]
// Para cada rota e viewport (390x844, 1440x900): status HTTP, console.error + pageerror, e CLS (layout-shift sem input recente) medido do início até 4s após o load.
import { chromium } from "playwright"
const base = process.env.BASE ?? "http://localhost:3000"
const rotas = process.argv[2].split(",")
const medirCls = process.argv[3] === "cls"
const b = await chromium.launch({ channel: "chrome" })
const linhas = []
for (const [w, h] of [[390, 844], [1440, 900]]) {
  const ctx = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1 })
  for (const r of rotas) {
    const p = await ctx.newPage()
    const erros = []
    p.on("pageerror", (e) => erros.push("pageerror: " + e.message.slice(0, 140)))
    p.on("console", (m) => { if (m.type() === "error") erros.push(m.text().slice(0, 160)) })
    await p.addInitScript(() => {
      window.__cls = 0; window.__shifts = []
      try {
        new PerformanceObserver((l) => { for (const e of l.getEntries()) if (!e.hadRecentInput) { window.__cls += e.value; window.__shifts.push({ v: +e.value.toFixed(4), t: Math.round(e.startTime), src: (e.sources || []).map((s) => (s.node && s.node.nodeName ? s.node.nodeName + "." + String(s.node.className || "").slice(0, 40) : "?")).slice(0, 2) }) } }).observe({ type: "layout-shift", buffered: true })
      } catch {}
    })
    let status = 0
    try { const resp = await p.goto(base + r, { waitUntil: "load", timeout: 60000 }); status = resp ? resp.status() : 0 } catch (e) { erros.push("goto: " + e.message.slice(0, 80)) }
    await p.waitForTimeout(4000)
    const m = await p.evaluate(() => ({ cls: window.__cls, shifts: window.__shifts })).catch(() => ({ cls: -1, shifts: [] }))
    const linha = { w, r, status, cls: +m.cls.toFixed(4), erros, shifts: m.shifts.slice(0, 4) }
    linhas.push(linha)
    console.log(`${w} ${r} status=${status}${medirCls ? " cls=" + linha.cls : ""} erros=${erros.length}${erros.length ? " :: " + erros.slice(0, 3).join(" || ") : ""}${medirCls && linha.cls > 0.02 ? " SHIFTS " + JSON.stringify(linha.shifts) : ""}`)
    await p.close()
  }
  await ctx.close()
}
await b.close()
const comErro = linhas.filter((l) => l.erros.length)
const clsRuim = linhas.filter((l) => l.cls > 0.02)
console.log(`\nRESUMO: ${linhas.length} medições; com console.error/pageerror: ${comErro.length}; status != 200: ${linhas.filter((l) => l.status !== 200).length}${medirCls ? `; CLS > 0,02: ${clsRuim.length}; pior CLS ${Math.max(...linhas.map((l) => l.cls)).toFixed(4)}` : ""}`)
