// R6 revisor R4: overlays (menu, sumário, ajustes, glossário, chat, diálogos do admin) abertos SÓ com teclado.
// Mede: axe serious/critical com o overlay aberto; foco entra no overlay; foco preso (30 Tabs e 5 Shift+Tab);
// foco visível em cada parada; Esc fecha e devolve o foco ao gatilho.
// Uso: BASE=http://localhost:3000 node scripts/r6/r4-overlays.mjs
import { chromium } from "playwright"
import { AxeBuilder } from "@axe-core/playwright"
import { writeFileSync } from "node:fs"
const base = process.env.BASE ?? "http://localhost:3000"
const casos = [
  [390, "/", "Menu"], [390, "/livro/01", "Menu"], [390, "/livro/01", "Sumário"], [390, "/livro/01", "Tamanho da letra e outras ações"],
  [390, "/livro/01", "termo:Temiku"], [390, "/contos/amara", "Sumário"], [390, "/contos/amara", "Tamanho da letra e outras ações"],
  [390, "/biblia/parte-01", "Sumário"], [390, "/biblia/parte-01", "Tamanho da letra e outras ações"], [390, "/mundo", "Sumário"],
  [390, "/personagens/temiku", "Conversar com a história"], [390, "/perguntas-ao-mundo", "Conversar com a história"],
  [390, "/admin/texto/livro/01", "Opções"], [390, "/admin/texto/livro/01", "Mais ferramentas"],
  [1440, "/", "Conversar com a história"], [1440, "/livro/01", "Menu"], [1440, "/livro/01", "Sumário"], [1440, "/livro/01", "Tamanho da letra e outras ações"],
  [1440, "/livro/01", "termo:Temiku"], [1440, "/biblia/parte-01", "Sumário"], [1440, "/contos/amara", "Sumário"], [1440, "/mundo", "Menu"],
  [1440, "/admin/texto/livro/01", "Opções"], [1440, "/admin/texto/livro/01", "Mais ferramentas"],
]
const b = await chromium.launch({ channel: "chrome" })
const res = []
for (const [w, rota, gat] of casos) {
  const ctx = await b.newContext({ viewport: { width: w, height: w < 800 ? 844 : 900 } })
  const p = await ctx.newPage()
  const linha = { vp: w, rota, gatilho: gat }
  try {
    await p.goto(base + rota, { waitUntil: "load", timeout: 240000 })
    await p.waitForLoadState("networkidle", { timeout: 15000 }).catch(() => {})
    await p.waitForTimeout(600)
    const loc = gat.startsWith("termo:")
      ? p.locator("main button[aria-haspopup]", { hasText: gat.slice(6) }).first()
      : p.getByRole("button", { name: gat, exact: true }).first()
    if (!(await loc.count()) || !(await loc.isVisible())) { linha.erro = "gatilho não visível"; res.push(linha); console.log(JSON.stringify(linha)); await ctx.close(); continue }
    await loc.evaluate((e) => e.setAttribute("data-r4-gatilho", "1"))
    await loc.focus()
    linha.focoVisivelGatilho = await p.evaluate(() => { const e = document.activeElement; const c = getComputedStyle(e); return (c.outlineStyle !== "none" && parseFloat(c.outlineWidth) > 0) || c.boxShadow !== "none" })
    await p.keyboard.press("Enter")
    await p.waitForTimeout(900)
    const sel = "[role=dialog]:visible, [role=menu]:visible, [role=alertdialog]:visible"
    linha.abriu = await p.locator(sel).count()
    // axe com overlay aberto
    const a = await new AxeBuilder({ page: p }).exclude("nextjs-portal").analyze()
    linha.axe = a.violations.filter((v) => v.impact === "serious" || v.impact === "critical").map((v) => ({ id: v.id, n: v.nodes.length, alvos: v.nodes.slice(0, 3).map((n) => n.target.join(" ")), resumo: v.nodes[0]?.failureSummary?.slice(0, 200) }))
    const estado = () => p.evaluate(() => {
      const e = document.activeElement
      const ov = e?.closest("[role=dialog], [role=menu], [role=alertdialog]")
      const c = e ? getComputedStyle(e) : null
      const visivel = c ? ((c.outlineStyle !== "none" && parseFloat(c.outlineWidth) > 0) || c.boxShadow !== "none") : false
      return { dentro: !!ov, tag: e?.tagName, nome: (e?.getAttribute("aria-label") || e?.textContent || "").trim().slice(0, 30), visivel }
    })
    linha.focoInicial = await estado()
    const paradas = []
    for (let i = 0; i < 30; i++) { await p.keyboard.press("Tab"); paradas.push(await estado()) }
    for (let i = 0; i < 5; i++) { await p.keyboard.press("Shift+Tab"); paradas.push(await estado()) }
    linha.fugas = paradas.filter((x) => !x.dentro).map((x) => x.tag + " " + x.nome)
    linha.semFocoVisivel = [...new Set(paradas.filter((x) => x.dentro && !x.visivel && x.tag !== "BODY").map((x) => x.tag + " " + x.nome))]
    linha.paradasUnicas = [...new Set(paradas.map((x) => x.nome))].length
    await p.screenshot({ path: `../ux/evidencias/R6/A11Y-12/overlay-${w}-${rota.replace(/\//g, "_")}-${gat.replace(/[^a-zA-Z]/g, "").slice(0, 16)}.png` }).catch(() => {})
    await p.keyboard.press("Escape")
    await p.waitForTimeout(700)
    linha.fechou = (await p.locator(sel).count()) === 0
    linha.focoDevolvido = await p.evaluate(() => document.activeElement?.getAttribute("data-r4-gatilho") === "1")
  } catch (e) { linha.erro = e.message.slice(0, 200) }
  res.push(linha)
  console.log(JSON.stringify(linha))
  await ctx.close()
}
await b.close()
writeFileSync("../ux/evidencias/R6/A11Y-12/overlays.json", JSON.stringify({ data: new Date().toISOString(), rodada: "R6 revisor R4", res }, null, 1))
