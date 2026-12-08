/*
 * Revisão R8 · rodada 3 · M8-UI-02 complemento (2026-12-07, revisor boas práticas + texto).
 * Varre TODO bloco de texto visível da /mundo (main + sumário/aside), não só os tipos do
 * console-cls-texto.cjs: p, li sem filhos de bloco, dd, dt, summary, label, h1–h4, legend,
 * figcaption, a de texto. Viúva = última linha com 1 palavra ou < 10 caracteres.
 * Estados: details fechados e abertos. Larguras 320/390/768/1024/1440.
 * Uso: node texto-amplo.cjs
 */
const path = require("path")
const fs = require("fs")
const { chromium } = require(path.resolve(__dirname, "../../../../../koru-viewer/node_modules/playwright"))
const BASE = "http://localhost:3210"

;(async () => {
  const browser = await chromium.launch()
  const out = { data: new Date().toISOString(), rodada: "r3", resultados: [] }
  for (const [w, h] of [[320, 640], [390, 844], [768, 1024], [1024, 768], [1440, 900]]) {
    for (const aberto of [false, true]) {
      const page = await browser.newPage({ viewport: { width: w, height: h } })
      await page.goto(BASE + "/mundo", { waitUntil: "networkidle", timeout: 120000 })
      await page.waitForTimeout(800)
      if (aberto) { await page.evaluate(() => document.querySelectorAll("details").forEach((d) => (d.open = true))); await page.waitForTimeout(300) }
      const r = await page.evaluate(() => {
        const BLOCO = "p,li,dd,dt,summary,label,h1,h2,h3,h4,legend,figcaption,a,button,span"
        const visivel = (el) => { const b = el.getBoundingClientRect(); const cs = getComputedStyle(el); return b.width > 0 && b.height > 0 && cs.visibility !== "hidden" && cs.display !== "none" && !el.closest(".sr-only,[aria-hidden=true]") }
        const range = document.createRange()
        function linhas(el) {
          const ps = []
          const wk = document.createTreeWalker(el, NodeFilter.SHOW_TEXT)
          let n
          while ((n = wk.nextNode())) {
            if (n.parentElement.closest(".sr-only,[aria-hidden=true]")) continue
            const re = /\S+/g; let m
            while ((m = re.exec(n.textContent))) {
              range.setStart(n, m.index); range.setEnd(n, m.index + m[0].length)
              const rs = range.getClientRects(); if (!rs.length || rs[0].width === 0) continue
              ps.push({ top: Math.round(rs[rs.length - 1].top), p: m[0] })
            }
          }
          const g = []
          for (const p of ps) { const x = g.find((y) => Math.abs(y.top - p.top) <= 3); if (x) x.ps.push(p.p); else g.push({ top: p.top, ps: [p.p] }) }
          g.sort((a, b) => a.top - b.top)
          return g.map((x) => x.ps.join(" "))
        }
        const raizes = [...document.querySelectorAll("main, aside, nav[aria-label]")]
        const vistos = new Set(); const itens = []
        for (const raiz of raizes) for (const el of raiz.querySelectorAll(BLOCO)) {
          if (vistos.has(el) || !visivel(el)) continue
          // só o bloco mais externo com texto: pula se o pai também é alvo com o mesmo texto
          if (el.querySelector("p,li,dd,dt,h1,h2,h3,h4,summary,label")) continue
          const t = el.textContent.replace(/\s+/g, " ").trim(); if (t.length < 2) continue
          const pai = el.parentElement.closest(BLOCO)
          if (pai && pai.textContent.replace(/\s+/g, " ").trim() === t && !pai.querySelector("p,li,dd,dt,h1,h2,h3,h4,summary,label")) continue
          vistos.add(el)
          const ls = linhas(el); const ult = ls[ls.length - 1] || ""
          const viuva = ls.length > 1 && (ult.split(/\s+/).length === 1 || ult.length < 10)
          itens.push({ tag: el.tagName.toLowerCase(), cls: String(el.className).slice(0, 50), texto: t.slice(0, 140), nLinhas: ls.length, ultima: ult, viuva })
        }
        return itens
      })
      out.resultados.push({ viewport: `${w}x${h}`, details: aberto ? "abertos" : "fechados", total: r.length, viuvas: r.filter((x) => x.viuva), itens: r })
      await page.close()
    }
  }
  fs.writeFileSync(path.join(__dirname, "texto-amplo.json"), JSON.stringify(out, null, 1))
  console.log(JSON.stringify(out.resultados.map((r) => ({ vp: r.viewport, d: r.details, total: r.total, viuvas: r.viuvas.map((v) => ({ tag: v.tag, texto: v.texto.slice(0, 80), ultima: v.ultima, n: v.nLinhas })) })), null, 1))
  await browser.close()
})().catch((e) => { console.error(e); process.exit(1) })
