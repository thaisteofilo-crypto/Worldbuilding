// R6 · E4 rodada 2 (BP-02): abre as stories do admin tocadas nesta rodada e registra erro de render/console.
// Uso: SB=http://localhost:6006 node scripts/r6/e4-r2-storybook.mjs
import { chromium } from "playwright"

const SB = process.env.SB ?? "http://localhost:6006"
const PREFIXOS = ["admin-abas", "admin-abassite", "admin-adminnav", "admin-capaseretratos", "admin-contasacao", "admin-levarsubstack", "admin-publicarcontrole", "admin-documento", "admin-editordetexto", "admin-editoraovivo", "admin-configuracoes", "admin-menuopcoes", "admin-gradeimagens", "admin-banners", "admin-areaaudio", "admin-listatextos", "admin-listaconversas"]
const idx = await (await fetch(`${SB}/index.json`)).json()
const ids = Object.values(idx.entries).filter((e) => e.type === "story" && PREFIXOS.some((p) => e.id.startsWith(p + "--"))).map((e) => e.id)
const b = await chromium.launch({ channel: "chrome" })
const p = await b.newPage()
let falhas = 0
for (const id of ids) {
  const erros = []
  const ouvir = (m) => { if (m.type() === "error" && !/favicon|Failed to load resource|ResizeObserver/.test(m.text())) erros.push(m.text().slice(0, 140)) }
  p.on("console", ouvir)
  p.on("pageerror", (e) => erros.push("pageerror " + e.message.slice(0, 140)))
  await p.goto(`${SB}/iframe.html?id=${id}&viewMode=story`, { waitUntil: "networkidle", timeout: 60000 }).catch((e) => erros.push(e.message.slice(0, 80)))
  await p.waitForTimeout(1200)
  const erroSb = await p.locator(".sb-show-errordisplay, #error-message:visible").count()
  if (erroSb) erros.push("Storybook mostrou erro de render")
  p.removeAllListeners("console")
  p.removeAllListeners("pageerror")
  if (erros.length) falhas++
  console.log(`${erros.length ? "FALHA" : "ok   "} ${id}${erros.length ? " · " + erros.join(" | ") : ""}`)
}
await b.close()
console.log(`stories: ${ids.length}, com erro: ${falhas}`)
