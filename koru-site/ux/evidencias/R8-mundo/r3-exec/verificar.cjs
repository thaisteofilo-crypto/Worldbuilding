// R8 rodada 3: sumário no topo, caixa x cards no 1º viewport, rótulo do epílogo.
const { chromium } = require("D:/Thaís/Worldbuilding - Korú/koru-site/koru-viewer/node_modules/playwright")
const path = require("path")
const fs = require("fs")
const OUT = __dirname
;(async () => {
  const browser = await chromium.launch()
  const res = {}
  for (const [w, h, mobile] of [[390, 844, true], [1440, 900, false]]) {
    const ctx = await browser.newContext({ viewport: { width: w, height: h }, isMobile: mobile, hasTouch: mobile, deviceScaleFactor: 1 })
    const page = await ctx.newPage()
    const erros = []
    page.on("pageerror", (e) => erros.push(String(e)))
    await page.goto("http://localhost:3210/mundo", { waitUntil: "networkidle" })
    await page.waitForTimeout(1200)
    const medir = () => page.evaluate(() => {
      const caixa = document.querySelector('[data-slot="controles-leitura"]')
      const cr = caixa.getBoundingClientRect()
      const cs = getComputedStyle(caixa)
      const visivel = cs.opacity !== "0" && !caixa.hasAttribute("data-oculto")
      const cards = [...document.querySelectorAll('[data-slot="leitura-largo"] li > a')].map((a) => a.getBoundingClientRect())
      const cobre = visivel && cards.some((c) => c.bottom > cr.top && c.top < cr.bottom && c.right > cr.left && c.left < cr.right)
      const h2 = [...document.querySelectorAll('[data-slot="leitura-shell"] h2[id]')].map((h) => h.id)
      return { scrollY: Math.round(scrollY), caixaVisivel: visivel, caixaCobreCard: cobre, h2 }
    }).then(async (m) => {
      // Abre o Sumário (clique no DOM: a caixa pode estar recolhida) e lê o item atual.
      await page.evaluate(() => [...document.querySelectorAll('[data-slot="controles-leitura"] button')].find((b) => /Sumário/.test(b.textContent)).click())
      await page.waitForSelector('[data-slot="sumario"] [aria-current]', { timeout: 5000 }).catch(() => null)
      m.sumarioAtivo = await page.evaluate(() => document.querySelector('[data-slot="sumario"] [aria-current]')?.textContent?.trim() ?? null)
      await page.keyboard.press("Escape")
      await page.waitForTimeout(400)
      return m
    })
    await page.screenshot({ path: path.join(OUT, `viewport1-${w}.png`) })
    const topo = await medir()
    // Rolar até as regras: caixa volta (sem card sob ela) e o sumário acompanha.
    await page.evaluate(() => document.getElementById("as-13-regras").scrollIntoView({ block: "center" }))
    await page.evaluate(() => window.scrollBy(0, -10))
    await page.waitForTimeout(800)
    const regras = await medir()
    await page.evaluate(() => document.getElementById("livro").scrollIntoView({ block: "start" }))
    await page.waitForTimeout(800)
    const livro = await medir()
    const epilogo = await page.locator("#bloco-livro ul > li").last().locator("p").textContent()
    res[w] = { topo, livro, regras, rotuloUltimoLivro: epilogo?.trim(), erros }
    await ctx.close()
  }
  fs.writeFileSync(path.join(OUT, "verificacao.json"), JSON.stringify(res, null, 2))
  console.log(JSON.stringify(res, null, 2))
  await browser.close()
})()
