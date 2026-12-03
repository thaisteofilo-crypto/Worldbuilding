// R6 · E1 (rodada 2): experimento de medida de coluna (TIP-04). Injeta variações de CSS na
// página de leitura e mede caracteres por linha (mesmo método de medir-tipografia-leitura.mjs:
// palavra a palavra por Range.getClientRects, última linha fora, 10 parágrafos > 120 car.).
// Uso: MSYS_NO_PATHCONV=1 BASE=http://localhost:3000 node scripts/r6/e1-cpl-experimento.mjs [rotas] [larguras]
import { chromium } from "playwright"

const BASE = process.env.BASE ?? "http://localhost:3000"
const ROTAS = (process.argv[2] ?? "/livro/01,/contos/amara,/biblia/parte-01,/biblia/parte-02,/mundo").split(",")
const LARGURAS = (process.argv[3] ?? "390,1024,1440").split(",").map(Number)
const VARIANTES = JSON.parse(process.env.VARIANTES ?? '{"atual":""}')

function medir() {
  const corpo = document.querySelector('[data-slot="leitura-corpo"]')
  const ps = [...(corpo?.querySelectorAll("p") ?? [])].filter((x) => {
    const t = x.textContent.trim()
    return t.length > 120 && !x.closest("table,blockquote,li,[data-slot=fim-de-texto]") && !/^→/.test(t)
  })
  const linhas = (p) => {
    const andar = document.createTreeWalker(p, NodeFilter.SHOW_TEXT)
    const porLinha = new Map()
    let n
    while ((n = andar.nextNode())) {
      const re = /\S+\s*/g
      let m
      while ((m = re.exec(n.textContent))) {
        const r = document.createRange()
        r.setStart(n, m.index)
        r.setEnd(n, m.index + m[0].length)
        const rs = r.getClientRects()
        if (!rs.length) continue
        const topo = Math.round(rs[0].top)
        porLinha.set(topo, (porLinha.get(topo) ?? 0) + m[0].length)
      }
    }
    return [...porLinha.entries()].sort((a, b) => a[0] - b[0]).map((e) => e[1]).slice(0, -1)
  }
  const medias = ps.slice(0, 10).map((p) => {
    const l = linhas(p)
    return l.length ? Math.round(l.reduce((a, b) => a + b, 0) / l.length) : null
  }).filter((x) => x !== null)
  const cs = corpo ? getComputedStyle(corpo) : null
  return { medias, fs: cs?.fontSize, largura: corpo ? Math.round(corpo.getBoundingClientRect().width) : null }
}

const b = await chromium.launch({ channel: "chrome" })
for (const w of LARGURAS) {
  const ctx = await b.newContext({ viewport: { width: w, height: 900 } })
  const p = await ctx.newPage()
  for (const r of ROTAS) {
    await p.goto(BASE + r, { waitUntil: "networkidle", timeout: 90000 })
    await p.evaluate(() => document.fonts.ready)
    for (const [nome, css] of Object.entries(VARIANTES)) {
      const tag = await p.addStyleTag({ content: css || "/* */" })
      await p.waitForTimeout(150)
      const m = await p.evaluate(medir)
      const min = Math.min(...m.medias), max = Math.max(...m.medias)
      console.log(`${w}\t${r}\t${nome}\tfs ${m.fs} col ${m.largura}\tmin ${min} max ${max}\t[${m.medias.join(",")}]`)
      await tag.evaluate((t) => t.remove())
    }
  }
  await ctx.close()
}
await b.close()
