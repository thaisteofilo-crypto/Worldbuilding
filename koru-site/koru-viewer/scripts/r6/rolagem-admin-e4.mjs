// R6 · E4: RESP-01/ADM-11 — rolagem horizontal nas telas do admin em 320, 390, 768, 1024 e 1440.
// Uso: MSYS_NO_PATHCONV=1 BASE=http://localhost:3000 node scripts/r6/rolagem-admin-e4.mjs
import { chromium } from "playwright"
import fs from "node:fs"
import path from "node:path"
const BASE = process.env.BASE ?? "http://localhost:3000"
const ROTAS = ["/admin", "/admin/texto/novo", "/admin/texto/contos/amara", "/admin/texto/contos/amara?parte=audio", "/admin/texto/contos/amara?parte=divulgar", "/admin/arquivo", "/admin/arquivo/configuracoes", "/admin/arquivo/conversas", "/admin/arquivo/ao-vivo"]
const b = await chromium.launch({ channel: "chrome" })
const res = { data: new Date().toISOString(), rodada: "R6 rodada 1 (E4)", telas: {} }
for (const w of [320, 390, 768, 1024, 1440]) {
  const p = await b.newPage({ viewport: { width: w, height: 800 } })
  for (const r of ROTAS) {
    await p.goto(BASE + r, { waitUntil: "networkidle" })
    await p.waitForTimeout(400)
    const m = await p.evaluate(() => ({ sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth }))
    res.telas[`${r} @${w}`] = { rolagemHorizontal: m.sw > m.cw, scrollWidth: m.sw, clientWidth: m.cw }
    if (m.sw > m.cw) console.log("HSCROLL", w, r, m.sw)
  }
  await p.close()
}
await b.close()
const n = Object.values(res.telas).filter((t) => t.rolagemHorizontal).length
console.log(`${Object.keys(res.telas).length} telas medidas, ${n} com rolagem horizontal`)
fs.writeFileSync(path.resolve(process.cwd(), "../ux/evidencias/R6/ADM-11/rolagem-horizontal-e4.json"), JSON.stringify(res, null, 2))
