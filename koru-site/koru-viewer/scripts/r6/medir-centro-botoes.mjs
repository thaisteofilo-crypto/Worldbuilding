// R6 UI-01: mede o centro da TINTA (pixels de ícone/texto) de cada botão vs. o centro da caixa. Uso: MSYS_NO_PATHCONV=1 BASE=http://localhost:3000 node scripts/r6/medir-centro-botoes.mjs /,/livro/01
import { chromium } from "playwright"
import { PNG } from "pngjs"

const paginas = process.argv[2]
  ? process.argv[2].split(",")
  : ["/", "/livro/01", "/mundo", "/contos", "/biblia", "/entrar", "/perguntas-ao-mundo", "/personagens/temiku", "/contos/amara"]
const base = process.env.BASE ?? "http://localhost:3000"
const b = await chromium.launch({ channel: "chrome" })
const res = new Map()

for (const [w, h] of [[390, 844], [1440, 900]]) {
  const p = await b.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 2 })
  for (const url of paginas) {
    try {
      await p.goto(base + url, { waitUntil: "networkidle", timeout: 30000 })
    } catch {
      continue
    }
    await p.addStyleTag({
      content:
        "*{transition:none!important;animation:none!important} button,a,[role=button],[role=radio]{border-color:transparent!important;box-shadow:none!important;outline:none!important}",
    })
    await p.waitForTimeout(500)
    const alvos = await p.$$('button, a[class*="rounded-full"], [role="button"], [role="radio"]')
    for (const el of alvos) {
      const info = await el
        .evaluate((e) => {
          const cs = getComputedStyle(e)
          const r = e.getBoundingClientRect()
          if (cs.display === "none" || cs.visibility === "hidden") return null
          if (r.width < 20 || r.height < 20 || r.height > 80) return null
          if (r.right < 0 || r.left > innerWidth) return null
          if (e.closest("p, li") && cs.display.startsWith("inline") && !/rounded-full/.test(String(e.className))) return null
          const cls = String(e.className?.baseVal ?? e.className)
          if (!e.querySelector("svg") && !/rounded-full/.test(cls)) return null
          const centrado = /center/.test(cs.justifyContent) || cs.textAlign === "center"
          const nome = (e.getAttribute("aria-label") || e.textContent || "").trim().replace(/\s+/g, " ").slice(0, 40)
          return { nome, centrado, cls: cls.slice(0, 110), slot: e.getAttribute("data-slot") || "" }
        })
        .catch(() => null)
      if (!info) continue
      let buf
      try {
        buf = await el.screenshot({ timeout: 3000 })
      } catch {
        continue
      }
      const png = PNG.sync.read(buf)
      const W = png.width, H = png.height, d = png.data
      const cnt = new Map()
      for (const y of [3, H - 4, Math.floor(H / 2)])
        for (let x = Math.floor(W * 0.08); x < W * 0.92; x++) {
          const i = (y * W + x) * 4
          const k = d[i] + "," + d[i + 1] + "," + d[i + 2]
          cnt.set(k, (cnt.get(k) || 0) + 1)
        }
      const bg = [...cnt.entries()].sort((a, c) => c[1] - a[1])[0][0].split(",").map(Number)
      let l = W, r = -1, t = H, bt = -1
      const raio = Math.min(W, H) / 2
      for (let y = 0; y < H; y++)
        for (let x = 0; x < W; x++) {
          const cx = Math.min(Math.max(x, raio), W - raio)
          if (Math.hypot(x - cx, y - H / 2) > raio - 5) continue // ignora o anel da borda
          const i = (y * W + x) * 4
          if (Math.abs(d[i] - bg[0]) + Math.abs(d[i + 1] - bg[1]) + Math.abs(d[i + 2] - bg[2]) > 90) {
            if (x < l) l = x
            if (x > r) r = x
            if (y < t) t = y
            if (y > bt) bt = y
          }
        }
      if (r < 0) continue
      const dy = ((t + bt) / 2 - (H - 1) / 2) / 2
      const dx = ((l + r) / 2 - (W - 1) / 2) / 2
      const k = info.nome + "|" + info.cls
      const reg = res.get(k) || { ...info, wh: `${W / 2}x${H / 2}`, dys: [], dxs: [], onde: new Set() }
      reg.dys.push(dy)
      reg.dxs.push(dx)
      reg.onde.add(w + url)
      res.set(k, reg)
    }
  }
  await p.close()
}
await b.close()

const pior = (arr) => arr.reduce((a, c) => (Math.abs(c) > Math.abs(a) ? c : a), 0)
const lista = [...res.values()].map((v) => ({ ...v, dy: pior(v.dys), dx: v.centrado ? pior(v.dxs) : 0 }))
const ruins = lista.filter((v) => Math.abs(v.dy) >= 1 || Math.abs(v.dx) >= 1.5).sort((a, c) => Math.abs(c.dy) + Math.abs(c.dx) - Math.abs(a.dy) - Math.abs(a.dx))
for (const v of ruins)
  console.log(`dy=${v.dy.toFixed(1)} dx=${v.dx.toFixed(1)} ${v.wh} "${v.nome}" slot=${v.slot} [${[...v.onde].slice(0, 3).join(" ")}] ${v.cls}`)
console.log(`medidos ${lista.length}, fora do centro ${ruins.length}`)
