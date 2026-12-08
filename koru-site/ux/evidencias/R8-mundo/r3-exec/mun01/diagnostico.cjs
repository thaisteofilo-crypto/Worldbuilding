// Reproduz os passos do MUN-01 (390) e mede quando o clique em "Sumário" abre o diálogo.
const { chromium, devices } = require("D:/Thaís/Worldbuilding - Korú/koru-site/koru-viewer/node_modules/playwright")
;(async () => {
  const browser = await chromium.launch()
  const out = []
  for (const texto of ["/contos/amara", "/contos/temi", "/livro/01"]) {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true })
    const page = await ctx.newPage()
    const t0 = Date.now()
    await page.goto("http://localhost:3210" + texto, { waitUntil: "domcontentloaded" })
    await page.locator('[data-slot="leitura-corpo"]').waitFor()
    const tCorpo = Date.now() - t0
    await page.evaluate(() => document.getElementById("p-8")?.scrollIntoView({ block: "start" }))
    await page.waitForTimeout(600)
    await page.evaluate(() => { window.dispatchEvent(new Event("touchmove")); window.scrollBy(0, -40) })
    await page.waitForTimeout(400)
    const antes = await page.evaluate(() => ({
      oculto: document.documentElement.hasAttribute("data-cromo-oculto"),
      caixaOculta: document.querySelector('[data-slot="controles-leitura"]')?.hasAttribute("data-oculto"),
    }))
    const hidratadoNoClique = await page.evaluate(() => {
      const b = [...document.querySelectorAll('[data-slot="controles-leitura"] button')].find((x) => /Sumário/.test(x.textContent))
      return !!b && Object.keys(b).some((k) => k.startsWith("__reactProps"))
    })
    const tClique = Date.now() - t0
    await page.getByRole("button", { name: "Sumário" }).click()
    const abriu = await page.getByRole("dialog").locator('[data-slot="neste-conto"]').first().waitFor({ timeout: 8000 }).then(() => true, () => false)
    const dialogos = await page.getByRole("dialog").count()
    let tHidratado = null
    for (let i = 0; i < 60; i++) {
      const ok = await page.evaluate(() => {
        const b = [...document.querySelectorAll('[data-slot="controles-leitura"] button')].find((x) => /Sumário/.test(x.textContent))
        return !!b && Object.keys(b).some((k) => k.startsWith("__reactProps"))
      })
      if (ok) { tHidratado = Date.now() - t0; break }
      await page.waitForTimeout(250)
    }
    out.push({ texto, tCorpo, tClique, hidratadoNoClique, tHidratado, antes, abriu, dialogos, tFim: Date.now() - t0 })
    if (!abriu) await page.screenshot({ path: __dirname + `/falha-${texto.replace(/\//g, "_")}.png` })
    await ctx.close()
  }
  console.log(JSON.stringify(out, null, 2))
  require("fs").writeFileSync(__dirname + "/diagnostico.json", JSON.stringify(out, null, 2))
  await browser.close()
})()
