// R6 rodada 2 (E2): o flutuante "Conversar com a história" não cobre conteúdo (RESP-01, UI-01).
// Usa a mesma medida de sobreposição do revisor (r4-medidas-pagina.mjs), só os pares que envolvem o chat.
import { chromium } from "playwright"
import { writeFileSync, mkdirSync } from "node:fs"
import { medirNaPagina } from "./r4-medidas-pagina.mjs"
const base = process.env.BASE ?? "http://localhost:3000"
const rotas = ["/", "/perguntas-ao-mundo", "/entrar", "/manutencao", "/rota-que-nao-existe", ...["temiku", "amara", "oruku", "beku", "obaru", "kemdi", "temi", "orike", "kairo"].map((c) => `/personagens/${c}`)]
const larguras = (process.argv[2] ?? "320,390,768,1024,1440").split(",").map(Number)
const out = "../ux/evidencias/R6/RESP-01"
mkdirSync(out, { recursive: true })
const b = await chromium.launch({ channel: "chrome" })
const res = []
let falhas = 0
for (const w of larguras) {
  for (const r of rotas) {
    let p = await b.newPage({ viewport: { width: w, height: w < 800 ? 844 : 900 } })
    let m, fab
    // Dev server com HMR: uma recarga no meio da medida destrói o contexto; tenta de novo.
    for (let tentativa = 1; ; tentativa++) {
      try {
        await p.goto(base + r, { waitUntil: "load", timeout: 240000 }).catch(() => {})
        await p.waitForLoadState("networkidle", { timeout: 15000 }).catch(() => {})
        await p.waitForTimeout(3000)
        m = await p.evaluate(medirNaPagina)
        fab = await p.evaluate(() => { const s = document.querySelector('[data-slot="chat-global"]'); return s ? (s.hasAttribute("data-afastado") ? "afastado" : "visivel") : "ausente" })
        break
      } catch (e) {
        if (tentativa >= 3) throw e
        await p.close().catch(() => {})
        p = await b.newPage({ viewport: { width: w, height: w < 800 ? 844 : 900 } })
      }
    }
    const chat = (m.sobre ?? []).filter((x) => /Conversar com a hist/.test(x.a + x.b))
    if (chat.length) falhas++
    res.push({ w, rota: r, fab, sobreChat: chat })
    console.log(w, r, "fab:", fab, "sobreposições com o chat:", chat.length, chat.length ? JSON.stringify(chat) : "")
    if (r.startsWith("/personagens/temiku")) await p.screenshot({ path: `${out}/e2-personagens-temiku-${w}-topo.png` })
    await p.close()
  }
}
await b.close()
writeFileSync(`${out}/e2-fab-sobreposicao.json`, JSON.stringify({ data: new Date().toISOString(), rodada: "R6 rodada 2 E2", res }, null, 1))
console.log(falhas ? `FALHA: ${falhas} telas com o chat sobre o conteúdo` : "OK: 0 sobreposições com o chat")
