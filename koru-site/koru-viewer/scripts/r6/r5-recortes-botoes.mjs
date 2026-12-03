// R6 revisor R5 (UI-01): recorte ampliado (4x) de botões suspeitos do medidor, para conferência visual.
import { chromium } from "playwright"
const base = process.env.BASE ?? "http://localhost:3000"
const out = process.argv[2]
const casos = process.env.CASOS ? JSON.parse(process.env.CASOS) : [
  [390, "/personagens/temi", "Ler o conto de Temi"],
  [1440, "/personagens/temiku", "Ler o conto de Temiku"],
  [390, "/", "Ler o capítulo 1"],
  [1440, "/", "Ler o primeiro conto"],
  [390, "/entrar", "Continuar com Google"],
  [390, "/livro/10", "Próximo: O que ela paga"],
  [390, "/admin/arquivo/banners", "Enviar imagem: Abertura do Livro"],
  [390, "/admin/arquivo/banners", "Enviar imagem: Cartão dos Contos"],
  [390, "/admin/texto/livro/01", "Áudio"],
  [390, "/admin/conexoes", "Baixar feed, story e link"],
  [390, "/perguntas-ao-mundo", "Como os Azuri tocam alguém?"],
]
const b = await chromium.launch({ channel: "chrome" })
let i = 0
for (const [w, url, nome] of casos) {
  const p = await b.newPage({ viewport: { width: w, height: w === 390 ? 844 : 900 }, deviceScaleFactor: 4 })
  await p.goto(base + url, { waitUntil: "networkidle", timeout: 60000 }).catch(() => {})
  await p.waitForTimeout(800)
  const el = p.getByRole("button", { name: nome, exact: true }).or(p.getByRole("link", { name: nome, exact: true })).or(p.getByRole("radio", { name: nome, exact: true })).or(p.getByRole("tab", { name: nome, exact: true })).first()
  try {
    await el.scrollIntoViewIfNeeded({ timeout: 5000 })
    const info = await el.evaluate((e) => { const r = e.getBoundingClientRect(); return `${Math.round(r.width)}x${Math.round(r.height)} html=${e.innerHTML.replace(/\s+/g, " ").slice(0, 300)}` })
    await el.screenshot({ path: `${out}/recorte-${++i}-${w}-${nome.replace(/[^\w]+/g, "_").slice(0, 30)}.png` })
    console.log(i, w, url, nome, info)
  } catch (e) { console.log("falhou", w, url, nome, e.message.slice(0, 80)) }
  await p.close()
}
await b.close()
