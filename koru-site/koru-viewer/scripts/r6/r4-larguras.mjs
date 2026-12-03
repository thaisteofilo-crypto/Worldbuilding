// R6 revisor R4 (RESP-01/RESP-02): 320, 390, 768, 1024, 1440 em todas as rotas do leitor e do admin.
// Mede rolagem horizontal, elementos fora da tela, texto cortado, sobreposição (separando a que envolve
// elemento fixo/sticky) e alvos < 44px. Uso: BASE=http://localhost:3000 node scripts/r6/r4-larguras.mjs [larguras] [leitor|admin|todas]
import { chromium } from "playwright"
import { writeFileSync } from "node:fs"
import { ROTAS_LEITOR, ROTAS_ADMIN, medirNaPagina } from "./r4-medidas-pagina.mjs"
const base = process.env.BASE ?? "http://localhost:3000"
const larguras = (process.argv[2] ?? "320,390,768,1024,1440").split(",").map(Number)
const g = process.argv[3] ?? "todas"
const rotas = g === "leitor" ? ROTAS_LEITOR : g === "admin" ? ROTAS_ADMIN : [...ROTAS_LEITOR, ...ROTAS_ADMIN]
const b = await chromium.launch({ channel: "chrome" })
const res = []
for (const w of larguras) {
  const p = await b.newPage({ viewport: { width: w, height: w < 800 ? 844 : 900 } })
  for (const r of rotas) {
    await p.goto(base + r, { waitUntil: "load", timeout: 240000 }).catch(() => {})
    await p.waitForLoadState("networkidle", { timeout: 15000 }).catch(() => {})
    await p.waitForTimeout(500)
    const m = await p.evaluate(medirNaPagina).catch((e) => ({ erro: e.message.slice(0, 120) }))
    delete m.contraste; delete m.naoTexto
    res.push({ w, rota: r, ...m })
    const sf = (m.sobre ?? []).filter((x) => !x.fixo).length
    console.log(w, r, "rolagemH", m.rolagemH, "sw", m.sw, "fora", m.nFora, "cortado", m.nCortado, "sobre(fluxo)", sf, "sobre(fixo)", (m.sobre ?? []).length - sf, "alvos<44", m.alvos?.length)
  }
  await p.close()
}
await b.close()
writeFileSync(`../ux/evidencias/R6/RESP-01/larguras-${g}-${larguras.join("_")}.json`, JSON.stringify({ data: new Date().toISOString(), rodada: "R6 revisor R4", base, res }, null, 1))
