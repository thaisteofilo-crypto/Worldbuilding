// R6 revisor R5 (BP-01/BP-02): repete uma rota (ou story) N vezes e imprime console.error/pageerror completos e respostas 404.
// Uso: node scripts/r6/r5-sonda-erro.mjs <url completa> [largura] [vezes]
import { chromium } from "playwright"
const [url, largura = "1440", vezes = "3"] = process.argv.slice(2)
const b = await chromium.launch({ channel: "chrome" })
for (let n = 0; n < Number(vezes); n++) {
  const p = await b.newPage({ viewport: { width: Number(largura), height: 900 } })
  p.on("pageerror", (e) => console.log(`[${n}] pageerror:`, e.message.slice(0, 600)))
  p.on("console", (m) => m.type() === "error" && console.log(`[${n}] console.error:`, m.text().slice(0, 600)))
  p.on("response", (r) => r.status() >= 400 && console.log(`[${n}] ${r.status()} ${r.url()}`))
  await p.goto(url, { waitUntil: "networkidle", timeout: 60000 }).catch((e) => console.log("goto", e.message))
  await p.waitForTimeout(2500)
  await p.close()
}
await b.close()
console.log("fim")
