// R8 rodada 2 de execução: verificação ao vivo da /mundo (viúvas, junção, áudio, rótulos, setas, imagens).
// Uso: node verificar.cjs <caminho do playwright>
const { chromium } = require(process.argv[2])
const fs = require("fs")
const path = require("path")
const BASE = "http://localhost:3210"
const OUT = __dirname
;(async () => {
  const b = await chromium.launch()
  const res = {}
  for (const w of [320, 390, 768, 1024, 1440]) {
    const p = await b.newPage({ viewport: { width: w, height: w >= 1024 ? 900 : 844 } })
    await p.goto(BASE + "/mundo")
    await p.locator('[data-slot="controles-leitura"]').waitFor()
    await p.evaluate(() => document.querySelectorAll("main details").forEach((d) => (d.open = true)))
    await p.waitForTimeout(500)
    const r = await p.evaluate(() => {
      const ultimaLinha = (el) => {
        const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT)
        const pal = []
        let n
        while ((n = walker.nextNode())) {
          const re = /\S+/g
          let m
          while ((m = re.exec(n.data))) {
            const rg = document.createRange()
            rg.setStart(n, m.index)
            rg.setEnd(n, m.index + m[0].length)
            const rc = rg.getClientRects()
            if (rc.length) pal.push({ t: m[0], y: Math.round(rc[rc.length - 1].top) })
          }
        }
        if (!pal.length) return null
        const yl = pal[pal.length - 1].y
        const linhas = new Set(pal.map((x) => x.y)).size
        const ult = pal.filter((x) => x.y === yl).map((x) => x.t).join(" ")
        return { linhas, ult }
      }
      const sel = ["main h1", "main h2", "#biblia ul li h3", "#bloco-personagens ul li h3", "#bloco-livro ul li h3", "main ul li p", "main ol h3", "main ol dd", "main ol li p", "[data-slot=leitura-shell] header p"]
      const falhas = []
      let total = 0
      for (const s of sel)
        document.querySelectorAll(s).forEach((el) => {
          if (!el.getClientRects().length) return
          const u = ultimaLinha(el)
          if (!u) return
          total++
          if (u.linhas > 1 && (u.ult.split(/\s+/).length < 2 || u.ult.replace(/\s/g, " ").length < 10)) falhas.push({ s, ult: u.ult, texto: el.textContent.trim().slice(0, 60) })
        })
      const livro = document.querySelector("#bloco-livro")
      const h2r = document.getElementById("as-13-regras")
      const juncao = livro && h2r ? Math.round(h2r.getBoundingClientRect().top - livro.getBoundingClientRect().bottom) : null
      const audio = Array.from(document.querySelectorAll("main button, main [role=button]")).filter((b) => /ouvir|áudio|play|pausar/i.test(b.getAttribute("aria-label") || b.textContent)).length
      const rotuloH1 = document.querySelector("[data-slot=rotulo-obra]")?.textContent.trim()
      const entrada = Array.from(document.querySelectorAll("main *")).filter((e) => e.children.length === 0 && /comece (por )?aqui/i.test(e.textContent)).map((e) => e.textContent.trim())
      const nomesComDigito = Array.from(document.querySelectorAll("#biblia li h3, #bloco-personagens li h3, #bloco-livro li h3")).map((h) => h.textContent).filter((t) => /\d/.test(t))
      const epilogo = document.querySelector('#bloco-livro a[href="/livro/epilogo"]')?.innerText.replace(/\s+/g, " ")
      const imgs = Array.from(document.querySelectorAll("#biblia li img, #bloco-personagens li img, #bloco-livro li img"))
      const cards = document.querySelectorAll("#biblia ul > li, #bloco-personagens ul > li, #bloco-livro ul > li").length
      return {
        textos: total,
        viuvas: falhas,
        juncaoLivroRegras: juncao,
        botoesAudioNoMain: audio,
        rotuloAcimaDoH1: rotuloH1,
        rotulosDeEntrada: entrada,
        nomesComDigito,
        epilogo,
        cards,
        imgs: imgs.length,
        imgsComSizes: imgs.filter((i) => i.getAttribute("sizes")).length,
        imgsEager: imgs.filter((i) => i.loading !== "lazy").length,
        fetchHigh: imgs.filter((i) => i.getAttribute("fetchpriority") === "high").length,
      }
    })
    res[w] = r
    if (w === 390 || w === 1440) {
      await p.evaluate(() => document.querySelectorAll("main details").forEach((d) => (d.open = false)))
      await p.evaluate(() => scrollTo(0, 0))
      await p.waitForTimeout(300)
      await p.screenshot({ path: path.join(OUT, `mundo-${w}-1o-viewport.png`) })
      await p.screenshot({ path: path.join(OUT, `mundo-${w}-inteira.png`), fullPage: true })
    }
    await p.close()
  }
  res.data = new Date().toISOString()
  fs.writeFileSync(path.join(OUT, "verificacao.json"), JSON.stringify(res, null, 2))
  console.log(JSON.stringify(res, null, 1).slice(0, 6000))
  await b.close()
})()
