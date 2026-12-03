// R6 revisor R4: caracteres por linha exatos (linhas cheias, sem a última de cada parágrafo), 10 parágrafos por página.
import { chromium } from "playwright"
const base = process.env.BASE ?? "http://localhost:3000"
const b = await chromium.launch({ channel: "chrome" })
for (const w of [390, 1024, 1440]) {
  const p = await b.newPage({ viewport: { width: w, height: 900 } })
  for (const r of ["/livro/01", "/contos/amara", "/biblia/parte-01", "/mundo"]) {
    await p.goto(base + r, { waitUntil: "networkidle", timeout: 240000 }); await p.waitForTimeout(400)
    const m = await p.evaluate(() => {
      const ps = [...document.querySelectorAll("main p")].filter((x) => x.textContent.trim().length > 200 && x.checkVisibility()).slice(0, 10)
      const linhas = []
      for (const p of ps) {
        const w = document.createTreeWalker(p, NodeFilter.SHOW_TEXT); const por = new Map(); let n
        while ((n = w.nextNode())) for (let i = 0; i < n.length; i++) { const rg = document.createRange(); rg.setStart(n, i); rg.setEnd(n, i + 1); const rc = rg.getClientRects()[0]; if (!rc) continue; const k = Math.round(rc.top / 4); por.set(k, (por.get(k) ?? 0) + 1) }
        const arr = [...por.entries()].sort((a, b) => a[0] - b[0]).map((x) => x[1]); arr.pop(); linhas.push(...arr)
      }
      linhas.sort((a, b) => a - b)
      return { n: linhas.length, min: linhas[0], p10: linhas[Math.floor(linhas.length * 0.1)], med: linhas[Math.floor(linhas.length / 2)], max: linhas[linhas.length - 1], fora: linhas.filter((x) => x > 75).length }
    })
    console.log(w, r, JSON.stringify(m))
  }
  await p.close()
}
await b.close()
