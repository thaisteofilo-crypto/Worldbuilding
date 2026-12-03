// R6 E3: axe-core (serious/critical) nas telas da E3 a 390 e 1440, com o menu do celular aberto.
// Uso: MSYS_NO_PATHCONV=1 BASE=http://localhost:3000 node scripts/r6/e3-axe.mjs
import { chromium } from "playwright"
import { AxeBuilder } from "@axe-core/playwright"
const base = process.env.BASE ?? "http://localhost:3000"
const rotas = (process.argv[2] ?? "/,/perguntas-ao-mundo,/entrar,/rota-que-nao-existe,/manutencao").split(",")
const b = await chromium.launch({ channel: "chrome" })
let total = 0
for (const [w, h] of [[390, 844], [1440, 900]]) {
  const ctx = await b.newContext({ viewport: { width: w, height: h } })
  const p = await ctx.newPage()
  const casos = rotas.map((r) => ({ r, menu: false }))
  if (w === 390) casos.push({ r: "/", menu: true })
  for (const { r, menu } of casos) {
    await p.goto(base + r, { waitUntil: "load", timeout: 240000 })
    await p.waitForLoadState("networkidle", { timeout: 15000 }).catch(() => {})
    await p.waitForTimeout(500)
    if (menu) {
      await p.getByRole("button", { name: "Menu" }).click()
      await p.locator("[role=dialog]").waitFor()
      await p.waitForTimeout(600)
    }
    const res = await new AxeBuilder({ page: p }).exclude("nextjs-portal").analyze()
    const graves = res.violations.filter((v) => v.impact === "serious" || v.impact === "critical")
    total += graves.length
    console.log(w, r + (menu ? " (menu aberto)" : ""), graves.length ? graves.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).slice(0, 3).join(" | ")}`).join(" ; ") : "0 serious/critical")
  }
  await ctx.close()
}
await b.close()
console.log("total", total)
