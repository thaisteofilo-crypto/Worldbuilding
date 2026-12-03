// R6 revisor R5 (UI-01): variante do medir-centro-botoes.mjs que mede o centro ÓPTICO.
// Vertical: centro das linhas com densidade de tinta >= 20% da linha mais densa (descarta descendentes, acentos e pontos esparsos).
// Horizontal: centro da tinta (só em botões de conteúdo centralizado).
// Descarta termos de glossário (cursor-help) e o botão do Next Dev Tools; marca botões cobertos por outro elemento.
// Uso: MSYS_NO_PATHCONV=1 BASE=http://localhost:3000 node scripts/r6/r5-centro-optico.mjs /,/livro/01
import { chromium } from "playwright"
import { PNG } from "pngjs"

const paginas = process.argv[2].split(",")
const base = process.env.BASE ?? "http://localhost:3000"
const b = await chromium.launch({ channel: "chrome" })
const res = new Map()

for (const [w, h] of [[390, 844], [1440, 900]]) {
  const p = await b.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 2 })
  for (const url of paginas) {
    try {
      await p.goto(base + url, { waitUntil: "networkidle", timeout: 60000 })
    } catch {
      continue
    }
    await p.addStyleTag({
      content:
        "*{transition:none!important;animation:none!important} button,a,[role=button],[role=radio]{border-color:transparent!important;box-shadow:none!important;outline:none!important}",
    })
    await p.waitForTimeout(600)
    const alvos = await p.$$('button, a[class*="rounded-full"], [role="button"], [role="radio"]')
    for (const el of alvos) {
      const info = await el
        .evaluate((e) => {
          const cs = getComputedStyle(e)
          const r = e.getBoundingClientRect()
          if (cs.display === "none" || cs.visibility === "hidden") return null
          if (r.width < 20 || r.height < 20 || r.height > 80) return null
          if (r.right < 0 || r.left > innerWidth) return null
          if (cs.cursor === "help") return null
          if (/Next\.js Dev Tools/.test(e.getAttribute("aria-label") || "")) return null
          if (e.closest("p, li") && cs.display.startsWith("inline") && !/rounded-full/.test(String(e.className))) return null
          const cls = String(e.className?.baseVal ?? e.className)
          if (!e.querySelector("svg") && !/rounded-full/.test(cls)) return null
          const centrado = /center/.test(cs.justifyContent) || cs.textAlign === "center"
          const nome = (e.getAttribute("aria-label") || e.textContent || "").trim().replace(/\s+/g, " ").slice(0, 40)
          return { nome, centrado, cls: cls.slice(0, 90), slot: e.getAttribute("data-slot") || "" }
        })
        .catch(() => null)
      if (!info) continue
      try {
        await el.scrollIntoViewIfNeeded({ timeout: 2000 })
      } catch {}
      const coberto = await el
        .evaluate((e) => {
          const r = e.getBoundingClientRect()
          const pts = [
            [r.left + r.width / 2, r.top + r.height / 2],
            [r.left + 10, r.bottom - 4],
            [r.right - 10, r.bottom - 4],
          ]
          return pts.some(([x, y]) => {
            const t = document.elementFromPoint(x, y)
            return t && !e.contains(t) && !t.contains(e)
          })
        })
        .catch(() => false)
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
      const raio = Math.min(W, H) / 2
      const linhas = new Array(H).fill(0)
      let l = W, r = -1
      for (let y = 0; y < H; y++)
        for (let x = 0; x < W; x++) {
          const cx = Math.min(Math.max(x, raio), W - raio)
          if (Math.hypot(x - cx, y - H / 2) > raio - 5) continue
          const i = (y * W + x) * 4
          if (Math.abs(d[i] - bg[0]) + Math.abs(d[i + 1] - bg[1]) + Math.abs(d[i + 2] - bg[2]) > 90) {
            linhas[y]++
            if (x < l) l = x
            if (x > r) r = x
          }
        }
      if (r < 0) continue
      const max = Math.max(...linhas)
      let t = -1, bt = -1
      for (let y = 0; y < H; y++)
        if (linhas[y] >= max * 0.2) {
          if (t < 0) t = y
          bt = y
        }
      const dy = ((t + bt) / 2 - (H - 1) / 2) / 2
      const dx = ((l + r) / 2 - (W - 1) / 2) / 2
      const k = info.nome + "|" + info.cls
      const reg = res.get(k) || { ...info, wh: `${W / 2}x${H / 2}`, dys: [], dxs: [], onde: new Set(), cobertoEm: new Set() }
      reg.dys.push(dy)
      reg.dxs.push(dx)
      reg.onde.add(w + url)
      if (coberto) reg.cobertoEm.add(w + url)
      res.set(k, reg)
    }
  }
  await p.close()
}
await b.close()

const pior = (a) => a.reduce((x, c) => (Math.abs(c) > Math.abs(x) ? c : x), 0)
const lista = [...res.values()].map((v) => ({ ...v, dy: pior(v.dys), dx: v.centrado ? pior(v.dxs) : 0 }))
const ruins = lista
  .filter((v) => Math.abs(v.dy) > 1 || Math.abs(v.dx) > 1)
  .sort((a, c) => Math.abs(c.dy) + Math.abs(c.dx) - Math.abs(a.dy) - Math.abs(a.dx))
for (const v of ruins)
  console.log(
    `dy=${v.dy.toFixed(1)} dx=${v.dx.toFixed(1)} ${v.wh} "${v.nome}" slot=${v.slot}${v.cobertoEm.size ? " COBERTO em " + [...v.cobertoEm].slice(0, 3).join(" ") : ""} [${[...v.onde].slice(0, 3).join(" ")}] ${v.cls}`,
  )
const cobertos = lista.filter((v) => v.cobertoEm.size)
console.log(
  `medidos ${lista.length}, fora do centro (>1px) ${ruins.length}, cobertos por outro elemento ${cobertos.length}: ${cobertos.map((v) => v.nome + " @" + [...v.cobertoEm][0]).join("; ")}`,
)
