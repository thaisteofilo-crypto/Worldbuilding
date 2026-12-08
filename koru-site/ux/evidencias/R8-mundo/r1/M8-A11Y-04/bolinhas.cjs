/* R8 r1 · M8-A11Y-04: contraste real da bolinha (elemento de ~12px com fundo) sobre o papel. */
const path = require("path"), fs = require("fs")
const { chromium } = require(path.resolve(__dirname, "../../../../../koru-viewer/node_modules/playwright"))
const lum = (c) => { const v = c.match(/[\d.]+/g).map(Number); const f = (x) => { x /= 255; return x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4 }; return 0.2126 * f(v[0]) + 0.7152 * f(v[1]) + 0.0722 * f(v[2]) }
const cr = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return +((x + 0.05) / (y + 0.05)).toFixed(2) }
;(async () => {
  const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 1440, height: 900 } }); const page = await ctx.newPage()
  await page.goto("http://localhost:3210/mundo", { waitUntil: "networkidle" })
  const d = await page.evaluate(() => {
    const papel = getComputedStyle(document.body).backgroundColor
    return { papel, dots: [...document.querySelectorAll("main ul.snap-x li p")].map((p) => {
      const cand = [...p.querySelectorAll("*")].filter((e) => { const r = e.getBoundingClientRect(); return r.width > 4 && r.width <= 16 })
      const e = cand[0]; const s = e ? getComputedStyle(e) : null
      return { rotulo: p.textContent.trim(), html: e ? e.outerHTML.slice(0, 160) : null, bg: s?.backgroundColor, borda: s ? s.borderTopColor + " " + s.borderTopWidth : null, fill: s?.fill }
    }) }
  })
  d.dots = d.dots.map((x) => ({ ...x, crBg: x.bg && !/, 0\)$/.test(x.bg) ? cr(x.bg, d.papel) : null, crBorda: x.borda && !/^rgba\(.*, 0\)/.test(x.borda) && !/ 0px$/.test(x.borda) ? cr(x.borda.split(" ").slice(0, 3).join(" "), d.papel) : null }))
  fs.writeFileSync(path.join(__dirname, "bolinhas.json"), JSON.stringify({ data: new Date().toISOString(), rodada: 1, ...d }, null, 2))
  console.log(d.papel); for (const x of d.dots) console.log(x.rotulo, x.bg, x.crBg, x.borda, x.crBorda)
  await b.close()
})()
