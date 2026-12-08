// Revisão R8 r2: o botão Sumário abre o diálogo com "Neste conto" em 390 (investigação da falha MUN-01)?
const path = require("path"), fs = require("fs")
const { chromium, devices } = require(path.resolve(__dirname, "../../../../../../koru-viewer/node_modules/playwright"))
;(async () => {
  const b = await chromium.launch()
  const out = []
  for (const rota of ["/contos/amara", "/livro/01"]) {
    const ctx = await b.newContext({ ...devices["Desktop Chrome"], viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 3, locale: "pt-BR" })
    const p = await ctx.newPage(); const msgs = []
    p.on("console", (m) => m.type() === "error" && msgs.push(m.text().slice(0, 300))); p.on("pageerror", (e) => msgs.push("pageerror " + String(e).slice(0, 300)))
    await p.goto("http://localhost:3210" + rota, { waitUntil: "networkidle", timeout: 120000 })
    await p.waitForTimeout(1500)
    await p.getByRole("button", { name: "Sumário" }).click()
    await p.waitForTimeout(1500)
    const dialogo = await p.getByRole("dialog").count()
    const neste = await p.locator('[role=dialog] [data-slot="neste-conto"]').count()
    const nesteFora = await p.locator('[data-slot="neste-conto"]').count()
    await p.screenshot({ path: path.join(__dirname, rota.replace(/\//g, "_") + "-390.png") })
    out.push({ rota, dialogo, nesteNoDialogo: neste, nesteNaPagina: nesteFora, msgs })
    await ctx.close()
  }
  fs.writeFileSync(path.join(__dirname, "sumario-mobile.json"), JSON.stringify({ data: new Date().toISOString(), rodada: "r2", out }, null, 1))
  console.log(JSON.stringify(out, null, 1)); await b.close()
})()
