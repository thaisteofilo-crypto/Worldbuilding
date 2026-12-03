// R6 revisor R4 (A11Y-11): axe com estados expandidos: todos os <details> abertos, abas do editor (Áudio, Divulgar),
// ficha de personagem com seções abertas, chat com pergunta sugerida respondida. 390 e 1440.
import { chromium } from "playwright"
import { AxeBuilder } from "@axe-core/playwright"
const base = process.env.BASE ?? "http://localhost:3000"
const casos = [
  ["/admin", "details"], ["/admin/leitoras", "details"], ["/admin/leitoras/livro/01", "details"], ["/admin/conexoes", "details"], ["/admin/arquivo", "details"],
  ["/admin/texto/livro/01", "aba:Áudio"], ["/admin/texto/livro/01", "aba:Divulgar"], ["/personagens/temiku", "details"], ["/mundo", "details"],
  ["/perguntas-ao-mundo", "sugestao"], ["/", "chat-sugestao"],
]
const b = await chromium.launch({ channel: "chrome" })
let total = 0
for (const [w, h] of [[390, 844], [1440, 900]]) {
  const ctx = await b.newContext({ viewport: { width: w, height: h } }); const p = await ctx.newPage()
  for (const [r, est] of casos) {
    await p.goto(base + r, { waitUntil: "networkidle", timeout: 240000 }).catch(() => {}); await p.waitForTimeout(500)
    let nota = ""
    if (est === "details") nota = String(await p.evaluate(() => { const d = [...document.querySelectorAll("details")]; d.forEach((x) => (x.open = true)); return d.length }))
    if (est.startsWith("aba:")) { const t = p.getByRole("button", { name: est.slice(4), exact: true }).or(p.getByRole("tab", { name: est.slice(4) })).first(); if (await t.isVisible().catch(() => false)) { await t.click(); nota = "aba aberta" } else nota = "aba não visível" }
    if (est === "sugestao") { const s = p.getByRole("button", { name: /De onde vem a luz/ }).first(); if (await s.isVisible().catch(() => false)) { await s.click(); nota = "sugestão clicada" } }
    if (est === "chat-sugestao") { await p.getByRole("button", { name: "Conversar com a história" }).first().click().catch(() => {}); await p.waitForTimeout(700); const s = p.locator("[role=dialog] button").filter({ hasText: /\?$/ }).first(); if (await s.isVisible().catch(() => false)) { await s.click(); nota = "pergunta do chat enviada" } }
    await p.waitForTimeout(2500)
    const a = await new AxeBuilder({ page: p }).exclude("nextjs-portal").analyze()
    const g = a.violations.filter((v) => v.impact === "serious" || v.impact === "critical")
    total += g.length
    console.log(w, r, est, nota, g.length ? g.map((v) => `${v.id}x${v.nodes.length}: ${v.nodes.slice(0, 2).map((n) => n.target.join(" ")).join(" | ")}`).join(" ; ") : "0 serious/critical")
  }
  await ctx.close()
}
await b.close()
console.log("total", total)
