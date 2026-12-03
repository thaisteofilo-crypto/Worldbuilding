// R6 revisor R4: axe-core (serious/critical) + contraste + alvos + transbordo em todas as rotas, 390 e 1440.
// Uso: BASE=http://localhost:3000 OUT=../ux/evidencias/R6/A11Y-11/auditoria.json node scripts/r6/r4-auditoria.mjs [leitor|admin|todas]
import { chromium } from "playwright"
import { AxeBuilder } from "@axe-core/playwright"
import { writeFileSync } from "node:fs"
import { ROTAS_LEITOR, ROTAS_ADMIN, medirNaPagina } from "./r4-medidas-pagina.mjs"
const base = process.env.BASE ?? "http://localhost:3000"
const grupo = process.argv[2] ?? "todas"
const rotas = grupo === "leitor" ? ROTAS_LEITOR : grupo === "admin" ? ROTAS_ADMIN : [...ROTAS_LEITOR, ...ROTAS_ADMIN]
const out = process.env.OUT ?? `../ux/evidencias/R6/A11Y-11/auditoria-${grupo}.json`
const b = await chromium.launch({ channel: "chrome" })
const res = []
for (const [w, h] of [[390, 844], [1440, 900]]) {
  const ctx = await b.newContext({ viewport: { width: w, height: h }, locale: "pt-BR" })
  const p = await ctx.newPage()
  for (const r of rotas) {
    const erros = []
    const onC = (m) => m.type() === "error" && erros.push(m.text().slice(0, 200))
    p.on("console", onC)
    let status = 0
    try {
      const resp = await p.goto(base + r, { waitUntil: "load", timeout: 240000 })
      status = resp?.status() ?? 0
      await p.waitForLoadState("networkidle", { timeout: 15000 }).catch(() => {})
      await p.waitForTimeout(700)
    } catch (e) { erros.push("goto " + e.message.slice(0, 100)) }
    let axe = []
    try {
      const a = await new AxeBuilder({ page: p }).exclude("nextjs-portal").analyze()
      axe = a.violations.filter((v) => v.impact === "serious" || v.impact === "critical").map((v) => ({ id: v.id, impact: v.impact, n: v.nodes.length, alvos: v.nodes.slice(0, 4).map((n) => n.target.join(" ")), resumo: v.nodes[0]?.failureSummary?.slice(0, 220) }))
    } catch (e) { axe = [{ id: "ERRO-AXE", alvos: [e.message.slice(0, 120)] }] }
    let m = null
    try { m = await p.evaluate(medirNaPagina) } catch (e) { m = { erro: e.message.slice(0, 150) } }
    p.off("console", onC)
    const linha = { vp: w, rota: r, url: p.url().replace(base, ""), status, axe, ...m, erros }
    res.push(linha)
    console.log(w, r, "status", status, "axe", axe.map((a) => a.id + "x" + a.n).join(",") || 0, "| contraste<", m?.contraste?.length, "naoTexto<3", m?.naoTexto?.length, "| alvos<44", m?.alvos?.length, "| rolagemH", m?.rolagemH, "fora", m?.nFora, "cortado", m?.nCortado, "sobre", m?.nSobre)
  }
  await ctx.close()
}
await b.close()
writeFileSync(out, JSON.stringify({ data: new Date().toISOString(), rodada: "R6 revisor R4", base, res }, null, 1))
console.log("salvo", out)
