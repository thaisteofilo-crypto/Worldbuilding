const { chromium } = require("C:/Users/THAIS TEOFILO/Desktop/Worldbuilding - Korú/koru-site/koru-viewer/node_modules/playwright")
;(async () => {
  const b = await chromium.launch()
  const out = {}
  for (const rota of ["contos/amara", "livro/01"]) {
    for (const w of [320, 390, 768, 1024, 1440]) {
      const p = await b.newPage({ viewport: { width: w, height: 900 } })
      await p.goto("http://localhost:3102/" + rota, { waitUntil: "networkidle" })
      await p.evaluate(() => document.fonts.ready)
      out[`${rota}@${w}`] = await p.evaluate(() => {
        const res = []
        const ps = Array.from(document.querySelectorAll('[data-slot="leitura-corpo"] p[id^="p-"]')).filter((p) => p.textContent.length > 300).slice(0, 10)
        for (const p of ps) {
          // caracteres da primeira linha completa
          const node = p.firstChild
          const r = document.createRange()
          const txt = p.textContent
          let n = 0, top = null
          const walker = document.createTreeWalker(p, NodeFilter.SHOW_TEXT)
          let t, count = 0, first = null
          outer: while ((t = walker.nextNode())) {
            for (let i = 0; i < t.length; i++) {
              r.setStart(t, i); r.setEnd(t, i + 1)
              const rect = r.getClientRects()[0]
              if (!rect) continue
              if (first === null) first = rect.top
              if (rect.top > first + 2) break outer
              count++
            }
          }
          res.push(count)
        }
        const cs = getComputedStyle(document.querySelector('[data-slot="leitura-corpo"] p'))
        return { min: Math.min(...res), max: Math.max(...res), fs: cs.fontSize, lh: cs.lineHeight }
      })
      await p.close()
    }
  }
  console.log(JSON.stringify(out, null, 1))
  await b.close()
})()
