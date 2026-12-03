// R6 · E5 rodada 2 (BP-02): abre as stories de Leitoras, Conexões e Social e lista 404 e erros de console.
import { chromium } from "playwright"
const SB = process.env.SB ?? "http://localhost:6006"
const b = await chromium.launch({ channel: "chrome" })
const p = await (await b.newContext({ viewport: { width: 1024, height: 900 } })).newPage()
const idx = await (await fetch(`${SB}/index.json`)).json()
const ids = Object.values(idx.entries).filter((e) => e.type === "story" && /^(admin-leitoras|admin-conexoes|social-)/.test(e.id)).map((e) => e.id)
let falhas = 0
for (const id of ids) {
  const erros = []
  const onResp = (r) => r.status() >= 400 && erros.push(`${r.status()} ${r.url().slice(0, 90)}`)
  const onCons = (m) => m.type() === "error" && erros.push(`console: ${m.text().slice(0, 120)}`)
  p.on("response", onResp); p.on("console", onCons)
  await p.goto(`${SB}/iframe.html?id=${id}&viewMode=story`, { waitUntil: "networkidle" })
  await p.waitForFunction(() => (document.querySelector("#storybook-root")?.childElementCount ?? 0) > 0, null, { timeout: 15000 }).catch(() => {})
  await p.waitForTimeout(1200)
  // conteúdo = elementos desenhados (o esqueleto não tem texto)
  const raiz = await p.evaluate(() => document.querySelector("#storybook-root")?.querySelectorAll("*").length ?? 0)
  p.off("response", onResp); p.off("console", onCons)
  if (erros.length || !raiz) falhas++
  console.log(`${erros.length || !raiz ? "FALHA" : "ok   "} ${id} nós=${raiz} ${erros.join(" | ")}`)
}
console.log(`${ids.length} stories, ${falhas} com falha`)
await b.close()
