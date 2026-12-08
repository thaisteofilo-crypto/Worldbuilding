// MUN-01 (390): abre o Sumário já hidratado, toca no 1º link de "Neste conto" e mede a navegação.
const { chromium } = require("D:/Thaís/Worldbuilding - Korú/koru-site/koru-viewer/node_modules/playwright")
;(async () => {
  const browser = await chromium.launch()
  const out = []
  for (const texto of ["/contos/amara", "/contos/temi", "/livro/01"]) {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true })
    const page = await ctx.newPage()
    const logs = []
    page.on("console", (m) => m.type() === "error" && logs.push(m.text().slice(0, 200)))
    page.on("pageerror", (e) => logs.push(String(e).slice(0, 200)))
    await page.goto("http://localhost:3210" + texto, { waitUntil: "networkidle" })
    await page.evaluate(() => document.getElementById("p-8")?.scrollIntoView({ block: "start" }))
    await page.waitForTimeout(600)
    await page.evaluate(() => { window.dispatchEvent(new Event("touchmove")); window.scrollBy(0, -40) })
    await page.waitForTimeout(400)
    await page.getByRole("button", { name: "Sumário" }).click()
    const link = page.getByRole("dialog").locator('[data-slot="neste-conto"]').getByRole("link").first()
    await link.scrollIntoViewIfNeeded()
    const href = await link.getAttribute("href")
    const t0 = Date.now()
    await link.click()
    const ok = await page.waitForURL(/\/personagens\//, { timeout: 30000 }).then(() => true, () => false)
    out.push({ texto, href, navegou: ok, ms: Date.now() - t0, url: page.url(), logs })
    if (!ok) await page.screenshot({ path: __dirname + `/ficha-falha${texto.replace(/\//g, "_")}.png` })
    await ctx.close()
  }
  console.log(JSON.stringify(out, null, 2))
  require("fs").writeFileSync(__dirname + "/ficha.json", JSON.stringify(out, null, 2))
  await browser.close()
})()
