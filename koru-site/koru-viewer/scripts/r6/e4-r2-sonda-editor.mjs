// R6 · E4 rodada 2: sonda do editor e da página do texto (A11Y-12, A11Y-13, HIE-01, HIE-02, PAR-03).
// Uso: MSYS_NO_PATHCONV=1 BASE=http://localhost:3000 node scripts/r6/e4-r2-sonda-editor.mjs
// Saída: koru-site/ux/evidencias/R6/A11Y-12/e4-r2-sonda-editor.json + prints do 1º viewport em HIE-01/.
import { chromium } from "playwright"
import fs from "node:fs"
import path from "node:path"

const BASE = process.env.BASE ?? "http://localhost:3000"
const RAIZ = path.resolve(process.cwd(), "../ux/evidencias/R6")
for (const d of ["A11Y-12", "HIE-01"]) fs.mkdirSync(path.join(RAIZ, d), { recursive: true })
const ROTAS = ["/admin/texto/livro/01", "/admin/texto/novo", "/admin/texto/contos/amara", "/admin/texto/biblia/parte-00"]
const navegador = await chromium.launch({ channel: "chrome" })
const saida = []

const lum = (c) => {
  const [r, g, b] = c.match(/[\d.]+/g).slice(0, 3).map(Number).map((v) => v / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4))
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}
const contraste = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m); return +((x + 0.05) / (y + 0.05)).toFixed(2) }

for (const [w, h] of [[390, 844], [1440, 900]]) {
  const movel = w < 768
  const ctx = await navegador.newContext({ viewport: { width: w, height: h }, hasTouch: movel, isMobile: movel })
  const page = await ctx.newPage()
  const erros = []
  page.on("pageerror", (e) => erros.push(e.message.slice(0, 120)))
  page.on("console", (m) => { if (m.type() === "error") erros.push(m.text().slice(0, 120)) })
  for (const rota of ROTAS) {
    erros.length = 0
    await page.goto(BASE + rota, { waitUntil: "networkidle", timeout: 120000 })
    await page.waitForSelector(".ProseMirror", { timeout: 30000 })
    await page.waitForTimeout(800)
    const nome = `${rota.replace(/^\//, "").replace(/[/?=&]+/g, "_")}-${w}.png`
    await page.screenshot({ path: path.join(RAIZ, "HIE-01", "e4r2-" + nome) })
    const r = { rota, largura: w }
    // HIE-01: h1 visível, primeiro título da página
    r.h1 = await page.evaluate(() => {
      const hs = [...document.querySelectorAll("h1")].filter((e) => e.getBoundingClientRect().width > 2)
      const h = hs[0]
      if (!h) return null
      const campo = h.querySelector("textarea")
      const cs = getComputedStyle(campo ?? h)
      return { quantos: hs.length, texto: (campo?.value ?? h.textContent).trim().slice(0, 40), tamanho: cs.fontSize, y: Math.round(h.getBoundingClientRect().top), headingsMarkdown: [...document.querySelectorAll(".ProseMirror h1")].length }
    })
    // A11Y-13: fio do campo de título contra o papel
    r.tituloFio = await page.evaluate(() => {
      const t = document.querySelector("textarea#titulo")
      if (!t) return null
      const cs = getComputedStyle(t)
      let fundo = "rgb(255,255,255)"
      for (let n = t.parentElement; n; n = n.parentElement) { const b = getComputedStyle(n).backgroundColor; if (b && !b.endsWith(", 0)") && b !== "transparent") { fundo = b; break } }
      return { largura: cs.borderBottomWidth, cor: cs.borderBottomColor, fundo }
    })
    if (r.tituloFio) r.tituloFio.contraste = contraste(r.tituloFio.cor, r.tituloFio.fundo)
    // barra de formatação antes de entrar no texto
    r.barraAntes = await page.locator('[role=toolbar][aria-label="Formatação"]:visible').count()
    // A11Y-12: Tab do título até o texto → anel visível
    const titulo = page.locator("textarea#titulo, #titulo-texto").first()
    if (await titulo.count()) {
      await titulo.focus()
      await page.keyboard.press("Tab")
      await page.waitForTimeout(150)
    }
    r.focoNoTexto = await page.evaluate(() => {
      const a = document.activeElement
      const cs = getComputedStyle(a)
      return { alvo: a?.className?.toString().slice(0, 30), contenteditable: a?.isContentEditable, outline: `${cs.outlineStyle} ${cs.outlineWidth} ${cs.outlineColor}`, visivel: cs.outlineStyle !== "none" && parseFloat(cs.outlineWidth) >= 2 }
    })
    r.barraDepois = await page.locator('[role=toolbar][aria-label="Formatação"]:visible').count()
    r.botoesBarra = await page.locator('[role=toolbar][aria-label="Formatação"]:visible button').evaluateAll((bs) => bs.map((b) => { const q = b.getBoundingClientRect(); return `${b.getAttribute("aria-label")} ${Math.round(q.width)}x${Math.round(q.height)}` }))
    // A11Y-12: Mais ferramentas → Esc devolve o foco ao gatilho
    const gatilho = page.locator('[role=toolbar][aria-label="Formatação"]:visible button[aria-label="Mais ferramentas"]').first()
    if (await gatilho.count()) {
      await gatilho.focus()
      await page.keyboard.press("Enter")
      await page.waitForSelector("[role=menu]", { timeout: 5000 }).catch(() => {})
      await page.keyboard.press("Escape")
      await page.waitForTimeout(250)
      r.escDevolveFoco = await page.evaluate(() => document.activeElement?.getAttribute("aria-label") ?? document.activeElement?.tagName)
    }
    // HIE-02: estado do editor perto do texto
    r.estado = await page.evaluate(() => {
      const e = [...document.querySelectorAll("[data-slot=estado-editor]")].find((x) => x.getBoundingClientRect().height > 0)
      return e ? { rotulo: e.getAttribute("aria-label"), texto: e.textContent.trim().slice(0, 40) } : null
    })
    r.erros = [...erros]
    saida.push(r)
    console.log(JSON.stringify(r))
  }
  await ctx.close()
}
await navegador.close()
fs.writeFileSync(path.join(RAIZ, "A11Y-12", "e4-r2-sonda-editor.json"), JSON.stringify(saida, null, 2))
