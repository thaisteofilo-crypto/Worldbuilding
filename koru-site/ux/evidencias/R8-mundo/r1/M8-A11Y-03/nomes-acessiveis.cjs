/* R8 r1 · M8-A11Y-03: nome acessível de cada card (CDP getPartialAXTree pelo próprio nó), sem confundir com outros links de mesmo href. */
const path = require("path"), fs = require("fs")
const { chromium } = require(path.resolve(__dirname, "../../../../../koru-viewer/node_modules/playwright"))
;(async () => {
  const b = await chromium.launch(); const r = {}
  for (const [w, h] of [[390, 844], [1440, 900]]) {
    const ctx = await b.newContext({ viewport: { width: w, height: h } }); const page = await ctx.newPage()
    await page.goto("http://localhost:3210/mundo", { waitUntil: "networkidle" })
    const cdp = await ctx.newCDPSession(page)
    const lista = []
    for (const sel of ["#biblia", "#bloco-personagens", "#bloco-livro"]) {
      const n = await page.locator(sel + " ul li a").count()
      for (let i = 0; i < n; i++) {
        const a = page.locator(sel + " ul li a").nth(i)
        const titulo = (await a.locator("h3").textContent()).replace(/ /g, " ").trim()
        const rot = (await a.locator("p").textContent()).trim()
        const { result } = await cdp.send("Runtime.evaluate", { expression: `document.querySelectorAll("${sel} ul li a")[${i}]` })
        const { nodes } = await cdp.send("Accessibility.getPartialAXTree", { objectId: result.objectId, fetchRelatives: false })
        const nome = (nodes[0]?.name?.value || "").replace(/ /g, " ")
        const low = nome.toLowerCase(), t = titulo.toLowerCase()
        const rep = low.split(t).length - 1
        lista.push({ trilho: sel, i, titulo, rotuloDom: rot, nome, len: nome.length, comeca: nome.startsWith(titulo), repeteNomeSemCaixa: rep > 1, ok: nome.startsWith(titulo) && nome.length <= 80 && rep <= 1 })
      }
    }
    r[w] = { total: lista.length, falhos: lista.filter((l) => !l.ok), lista }
    await ctx.close()
  }
  await b.close()
  fs.writeFileSync(path.join(__dirname, "nomes-acessiveis.json"), JSON.stringify({ data: new Date().toISOString(), rodada: 1, ...r }, null, 2))
  for (const w of Object.keys(r)) console.log(w, r[w].total, JSON.stringify(r[w].falhos))
})()
