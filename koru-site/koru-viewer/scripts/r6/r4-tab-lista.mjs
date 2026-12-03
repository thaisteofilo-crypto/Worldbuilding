// R6 revisor R4: lista todas as paradas de Tab de uma rota (nome, tag), para auditar alcance por teclado.
// Uso: node scripts/r6/r4-tab-lista.mjs <rota> <largura> [max]
import { chromium } from "playwright"
const [rota, w, max = "120"] = process.argv.slice(2)
const b = await chromium.launch({ channel: "chrome" })
const p = await b.newPage({ viewport: { width: Number(w), height: Number(w) < 800 ? 844 : 900 } })
await p.goto((process.env.BASE ?? "http://localhost:3000") + rota, { waitUntil: "networkidle", timeout: 240000 }); await p.waitForTimeout(600)
const out = []
for (let i = 0; i < Number(max); i++) {
  await p.keyboard.press("Tab")
  const s = await p.evaluate(() => { const e = document.activeElement; if (!e || e === document.body) return "BODY"; const lab = e.labels?.[0]?.textContent; return `${e.tagName} "${(e.getAttribute("aria-label") || lab || e.textContent || e.getAttribute("placeholder") || "").trim().replace(/\s+/g, " ").slice(0, 40)}"` })
  out.push(`${i + 1}. ${s}`)
  if (s === "BODY") break
}
console.log(out.join("\n"))
await b.close()
