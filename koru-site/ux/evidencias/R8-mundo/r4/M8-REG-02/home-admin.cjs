/*
 * Revisão R8 · rodada 4 (revisor independente) · M8-REG-02 (2026-12-07).
 * Home (/) em 390 e 1440: captura de página inteira com o mesmo método da base E0
 * (base/medir-base.cjs), diff de pixels contra base/home-*.png e geometria do 1º card
 * de Personagens da home campo a campo contra base/card-home.json (390, 576, 768, 992, 1200, 1440).
 * Admin ao vivo: status e destino de /admin/arquivo/ao-vivo sem sessão.
 */
const path = require("path")
const fs = require("fs")
const { chromium } = require(path.resolve(__dirname, "../../../../../koru-viewer/node_modules/playwright"))
const URL = "http://localhost:3210"
const BASE = path.resolve(__dirname, "../../base")
const OUT = __dirname

;(async () => {
  const b = await chromium.launch()
  const res = { data: new Date().toISOString(), rodada: "r4", pixdiff: {}, card: {}, admin: null }
  const baseCard = JSON.parse(fs.readFileSync(path.join(BASE, "card-home.json"), "utf8"))
  for (const w of [390, 576, 768, 992, 1200, 1440]) {
    const p = await b.newPage({ viewport: { width: w, height: w <= 390 ? 844 : 900 } })
    await p.goto(URL + "/", { waitUntil: "networkidle", timeout: 120000 })
    await p.locator("#personagens").scrollIntoViewIfNeeded()
    await p.waitForTimeout(1200)
    const atual = await p.evaluate(() => {
      const li = document.querySelector("#personagens ul > li"); if (!li) return null
      const img = li.querySelector("div.aspect-square"), h3 = li.querySelector("h3"), rot = li.querySelector("p")
      const R = (e) => e.getBoundingClientRect(); const cs = (e) => getComputedStyle(e)
      const h2 = document.getElementById("secao-personagens")
      const f = (e) => ({ family: cs(e).fontFamily, size: cs(e).fontSize, weight: cs(e).fontWeight, lh: cs(e).lineHeight, ls: cs(e).letterSpacing, tt: cs(e).textTransform, color: cs(e).color })
      return { liW: +R(li).width.toFixed(2), x: +R(li).left.toFixed(2), imgW: +R(img).width.toFixed(2), imgH: +R(img).height.toFixed(2), aspect: +(R(img).width / R(img).height).toFixed(3), radius: cs(img).borderRadius,
        h3: f(h3), rot: f(rot), gapImgH3: +(R(h3).top - R(img).bottom).toFixed(2), gapH3Rot: +(R(rot).top - R(h3).bottom).toFixed(2), h3H: +R(h3).height.toFixed(2), rotH: +R(rot).height.toFixed(2),
        dotW: +R(rot.firstElementChild).width.toFixed(2), dotH: +R(rot.firstElementChild).height.toFixed(2), h2x: h2 ? +R(h2).left.toFixed(2) : null, trilhoRight: +R(li.parentElement).right.toFixed(2), innerWidth }
    })
    const ref = baseCard.larguras[w]
    const diffs = []
    const cmp = (k, a, r) => {
      if (a && typeof a === "object") { for (const kk of Object.keys(r || {})) cmp(k + "." + kk, a[kk], r[kk]); return }
      if (typeof r === "number" ? Math.abs(a - r) > 0.5 : a !== r) diffs.push({ campo: k, base: r, atual: a })
    }
    for (const k of Object.keys(ref || {})) cmp(k, atual && atual[k], ref[k])
    res.card[w] = { diffs, atual }
    if (w === 390 || w === 1440) {
      const arq = path.join(OUT, `home-${w}.png`)
      await p.screenshot({ path: arq, fullPage: true })
      const A = "data:image/png;base64," + fs.readFileSync(path.join(BASE, `home-${w}.png`)).toString("base64")
      const B = "data:image/png;base64," + fs.readFileSync(arq).toString("base64")
      const q = await b.newPage()
      res.pixdiff[w] = await q.evaluate(async ([A, B]) => {
        const ld = (s) => new Promise((r) => { const i = new Image(); i.onload = () => r(i); i.src = s })
        const [x, y] = await Promise.all([ld(A), ld(B)])
        const W = Math.min(x.width, y.width), H = Math.min(x.height, y.height)
        const c = (n) => { const k = document.createElement("canvas"); k.width = W; k.height = H; const g = k.getContext("2d"); g.drawImage(n, 0, 0); return g.getImageData(0, 0, W, H).data }
        const d1 = c(x), d2 = c(y); let diff = 0; let minY = 1e9, maxY = -1
        for (let i = 0; i < d1.length; i += 4) {
          if (Math.abs(d1[i] - d2[i]) + Math.abs(d1[i + 1] - d2[i + 1]) + Math.abs(d1[i + 2] - d2[i + 2]) > 30) { diff++; const yy = Math.floor(i / 4 / W); if (yy < minY) minY = yy; if (yy > maxY) maxY = yy }
        }
        return { base: [x.width, x.height], atual: [y.width, y.height], pct: +((100 * diff) / (W * H)).toFixed(3), faixaY: diff ? [minY, maxY] : null }
      }, [A, B])
      await q.close()
    }
    await p.close()
  }
  const p = await b.newPage()
  const r = await p.goto(URL + "/admin/arquivo/ao-vivo", { waitUntil: "domcontentloaded", timeout: 120000 })
  res.admin = { status: r && r.status(), urlFinal: p.url() }
  await p.close()
  fs.writeFileSync(path.join(OUT, "home-admin.json"), JSON.stringify(res, null, 1))
  console.log(JSON.stringify({ pixdiff: res.pixdiff, cardDiffs: Object.fromEntries(Object.entries(res.card).map(([k, v]) => [k, v.diffs])), admin: res.admin }, null, 1))
  await b.close()
})().catch((e) => { console.error(e); process.exit(1) })
