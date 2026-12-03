// R6 · E1 (TIP-01): tamanhos de letra distintos computados na página inteira (nós de texto visíveis),
// mesmo filtro de medir-tipografia-leitura.mjs. Uso: node scripts/r6/e1-tamanhos.mjs "/rota,/rota" [larguras]
import { chromium } from "playwright"
const BASE = process.env.BASE ?? "http://localhost:3000"
const b = await chromium.launch({ channel: "chrome" })
for (const w of (process.argv[3] ?? "390,1440").split(",").map(Number)) {
  const p = await (await b.newContext({ viewport: { width: w, height: 900 } })).newPage()
  const erros = []
  p.on("console", (m) => m.type() === "error" && erros.push(m.text().slice(0, 120)))
  for (const r of process.argv[2].split(",")) {
    const resp = await p.goto(BASE + r, { waitUntil: "networkidle", timeout: 90000 })
    const t = await p.evaluate(() => {
      const tam = new Map()
      const andar = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT)
      let n
      while ((n = andar.nextNode())) {
        if (!n.textContent.trim()) continue
        const el = n.parentElement
        if (!el || el.closest("[aria-hidden=true],script,style,noscript,.sr-only,[hidden]")) continue
        const cs = getComputedStyle(el)
        if (cs.visibility === "hidden" || cs.display === "none") continue
        const r = el.getBoundingClientRect()
        if (r.width === 0 || r.height === 0) continue
        const k = Math.round(parseFloat(cs.fontSize) * 100) / 100
        if (!tam.has(k)) tam.set(k, el.textContent.trim().slice(0, 30))
      }
      return [...tam.entries()].sort((a, b) => a[0] - b[0])
    })
    console.log(w, r, resp?.status(), t.length, t.map(([k, v]) => `${k}(${v})`).join(" | "), erros.splice(0).join(" ; "))
  }
}
await b.close()
