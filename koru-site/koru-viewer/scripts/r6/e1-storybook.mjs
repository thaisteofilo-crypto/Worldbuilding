// R6 E1 (BP-02): abre as stories da leitura no Storybook e conta erros.
import { chromium } from "playwright"
const base = process.env.SB ?? "http://localhost:6006"
const ids = (process.argv[2] ?? "").split(",").filter(Boolean)
const b = await chromium.launch({ channel: "chrome" })
const p = await b.newPage({ viewport: { width: 1200, height: 900 } })
const idx = await (await fetch(base + "/index.json")).json()
const alvo = ids.length ? ids : Object.keys(idx.entries).filter((k) => /^(leitura-(fimdetexto|diagramacao|rotulocapitulo|rotuloobra|erroleitura|proximolink)|lore-(ficha|bibliamdx|nesteconto)|koru-mdx)/.test(k) && idx.entries[k].type === "story")
let falhas = 0
for (const id of alvo) {
  const erros = []
  p.removeAllListeners("pageerror"); p.removeAllListeners("console")
  p.on("pageerror", (e) => erros.push(e.message.slice(0, 160)))
  p.on("console", (m) => m.type() === "error" && erros.push(m.text().slice(0, 160)))
  await p.goto(`${base}/iframe.html?id=${id}&viewMode=story`, { waitUntil: "networkidle" })
  await p.waitForFunction(() => document.querySelector("#storybook-root")?.children.length, null, { timeout: 8000 }).catch(() => {})
  const vazio = await p.evaluate(() => !document.querySelector("#storybook-root")?.children.length)
  if (erros.length || vazio) falhas++
  console.log(erros.length || vazio ? "FALHA" : "ok  ", id, vazio ? "(vazio)" : "", erros.slice(0, 2).join(" | "))
}
console.log(`${alvo.length} stories, ${falhas} com erro`)
await b.close()
