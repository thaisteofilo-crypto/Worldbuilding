// R6 · E1: mostra as linhas dos parágrafos com média < 45 car. (390) para entender a quebra (TIP-04).
import { chromium } from "playwright"
const BASE = process.env.BASE ?? "http://localhost:3000"
const CSS = process.env.CSS ?? ""
const b = await chromium.launch({ channel: "chrome" })
const p = await (await b.newContext({ viewport: { width: 390, height: 844 } })).newPage()
for (const r of process.argv[2].split(",")) {
  await p.goto(BASE + r, { waitUntil: "networkidle" })
  if (CSS) await p.addStyleTag({ content: CSS })
  await p.waitForTimeout(200)
  const out = await p.evaluate(() => {
    const corpo = document.querySelector('[data-slot="leitura-corpo"]')
    const ps = [...corpo.querySelectorAll("p")].filter((x) => { const t = x.textContent.trim(); return t.length > 120 && !x.closest("table,blockquote,li,[data-slot=fim-de-texto]") && !/^→/.test(t) }).slice(0, 10)
    return ps.map((p) => {
      const andar = document.createTreeWalker(p, NodeFilter.SHOW_TEXT); const por = new Map(); let n
      while ((n = andar.nextNode())) { const re = /\S+\s*/g; let m; while ((m = re.exec(n.textContent))) { const rg = document.createRange(); rg.setStart(n, m.index); rg.setEnd(n, m.index + m[0].length); const rs = rg.getClientRects(); if (!rs.length) continue; const t = Math.round(rs[0].top); por.set(t, (por.get(t) ?? "") + m[0]) } }
      const ls = [...por.entries()].sort((a, b) => a[0] - b[0]).map((e) => e[1])
      const med = ls.slice(0, -1); const media = med.length ? Math.round(med.reduce((a, l) => a + l.length, 0) / med.length) : null
      return { media, ls }
    }).filter((x) => x.media !== null && x.media < 45)
  })
  console.log("==", r); for (const o of out) { console.log(o.media); for (const l of o.ls) console.log("   |" + l + "|" + l.length) }
}
await b.close()
