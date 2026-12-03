// R6 · E5 (A11Y-11 nas telas de Leitoras e Conexões): axe-core em 390 e 1440, com os canais abertos e a tabela aberta.
// Uso: MSYS_NO_PATHCONV=1 BASE=http://localhost:3000 node scripts/r6/e5-axe.mjs
import { chromium } from "playwright"
import { AxeBuilder } from "@axe-core/playwright"
import fs from "node:fs"
import path from "node:path"

const base = process.env.BASE ?? "http://localhost:3000"
const rotas = [
  ["/admin/leitoras", null],
  ["/admin/leitoras", "details"],
  ["/admin/leitoras?periodo=hoje", null],
  ["/admin/leitoras?simular=erro", null],
  ["/admin/leitoras/contos/temiku", null],
  ["/admin/conexoes", null],
  ["/admin/conexoes?obra=contos/amara", "details"],
]
const b = await chromium.launch({ channel: "chrome" })
const saida = []
for (const [w, h] of [[390, 844], [1440, 900]]) {
  const ctx = await b.newContext({ viewport: { width: w, height: h } })
  const p = await ctx.newPage()
  for (const [url, abrir] of rotas) {
    await p.goto(base + url, { waitUntil: "networkidle" })
    if (abrir) await p.evaluate(() => document.querySelectorAll("main details").forEach((d) => (d.open = true)))
    await p.waitForTimeout(400)
    const r = await new AxeBuilder({ page: p }).include("main").analyze()
    const graves = r.violations.filter((v) => v.impact === "serious" || v.impact === "critical")
    saida.push({ largura: w, rota: url, aberto: Boolean(abrir), graves: graves.map((v) => ({ id: v.id, n: v.nodes.length, alvo: v.nodes[0]?.target })) })
    console.log(`${w} ${url}${abrir ? " (aberto)" : ""}: ${graves.length} graves ${graves.map((v) => v.id).join(",")}`)
  }
  await ctx.close()
}
await b.close()
const dir = path.resolve("..", "ux", "evidencias", "R6", "ADM-14")
fs.mkdirSync(dir, { recursive: true })
fs.writeFileSync(path.join(dir, "axe-leitoras-conexoes.json"), JSON.stringify({ data: new Date().toISOString(), rodada: "R6", saida }, null, 2))
