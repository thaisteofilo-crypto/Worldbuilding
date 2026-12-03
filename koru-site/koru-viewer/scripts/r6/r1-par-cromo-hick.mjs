// R6 · Revisor R1 (rodada 1) · PAR-05 (cromo recolhe; texto ≥ 80% da altura) e PAR-06 (lei de Hick)
// PAR-05: em cada página de leitura, rola para baixo (roda/toque), mede quanto da altura do viewport
//   fica coberto por elementos fixos/pegajosos visíveis (cabeçalho, barra de controles, botões flutuantes);
//   depois rola um pouco para cima e confere se o cromo volta.
// PAR-06: abre menus/sheets/conjuntos de escolha e conta opções e grupos (títulos/rótulos/fieldsets).
// Uso: MSYS_NO_PATHCONV=1 BASE=http://localhost:3000 node scripts/r6/r1-par-cromo-hick.mjs
// Saída: koru-site/ux/evidencias/R6/PAR-05/r1-cromo.json e PAR-06/r1-hick.json (+ prints)
import { chromium } from "playwright"
import fs from "node:fs"
import path from "node:path"

const BASE = process.env.BASE ?? "http://localhost:3000"
const R = path.resolve(process.cwd(), "../ux/evidencias/R6")
for (const d of ["PAR-05", "PAR-06"]) fs.mkdirSync(path.join(R, d), { recursive: true })
const nav = await chromium.launch({ channel: "chrome" })
const cromo = { data: new Date().toISOString(), rodada: "R6 rodada 1 · revisor R1", medidas: [] }
const hick = { data: new Date().toISOString(), rodada: "R6 rodada 1 · revisor R1", conjuntos: [] }

function cobertura() {
  // elementos fixed/sticky visíveis que cobrem a área de leitura
  const fixos = []
  for (const el of document.querySelectorAll("body *")) {
    const s = getComputedStyle(el)
    if (s.position !== "fixed" && s.position !== "sticky") continue
    if (s.display === "none" || s.visibility === "hidden" || Number(s.opacity) < 0.05) continue
    const r = el.getBoundingClientRect()
    if (r.width < 20 || r.height < 8 || r.bottom <= 0 || r.top >= innerHeight) continue
    if (r.height > innerHeight * 0.9) continue // contêineres de página inteira
    if (el.closest("nextjs-portal")) continue
    fixos.push({ el, r, nome: (el.getAttribute("data-slot") || el.tagName.toLowerCase()) + (el.getAttribute("aria-label") ? "[" + el.getAttribute("aria-label") + "]" : "") })
  }
  // só os mais externos
  const ext = fixos.filter((f) => !fixos.some((o) => o !== f && o.el.contains(f.el)))
  // faixas verticais cobertas na coluna do texto
  const p = [...document.querySelectorAll("main p")].find((e) => e.getBoundingClientRect().width > 200)
  const col = p ? p.getBoundingClientRect() : { left: 0, right: innerWidth }
  const faixas = ext.filter((f) => f.r.right > col.left && f.r.left < col.right).map((f) => [Math.max(0, f.r.top), Math.min(innerHeight, f.r.bottom)]).sort((a, b) => a[0] - b[0])
  let coberto = 0, fim = -1
  for (const [a, b] of faixas) { if (b <= fim) continue; coberto += b - Math.max(a, fim); fim = b }
  return { coberto: Math.round(coberto), textoPct: Math.round(((innerHeight - coberto) / innerHeight) * 1000) / 10, elementos: ext.map((f) => `${f.nome} y${Math.round(f.r.top)} h${Math.round(f.r.height)} w${Math.round(f.r.width)}`) }
}

for (const [w, h] of [[390, 844], [1440, 900]]) {
  const movel = w < 768
  const ctx = await nav.newContext({ viewport: { width: w, height: h }, hasTouch: movel, isMobile: movel })
  let page = await ctx.newPage()
  page.setDefaultTimeout(30000)

  // ── PAR-05 ──
  for (const rota of ["/livro/01", "/contos/amara", "/biblia/parte-03", "/mundo"]) {
    await page.goto(BASE + rota, { waitUntil: "networkidle", timeout: 120000 })
    await page.waitForTimeout(800)
    const inicio = await page.evaluate(cobertura)
    for (let i = 0; i < 8; i++) { await page.mouse.wheel(0, 300); await page.waitForTimeout(120) }
    await page.waitForTimeout(900)
    const descendo = await page.evaluate(cobertura)
    await page.screenshot({ path: path.join(R, "PAR-05", `r1-${rota.replace(/\//g, "_").slice(1)}-${w}-descendo.png`) })
    for (let i = 0; i < 2; i++) { await page.mouse.wheel(0, -200); await page.waitForTimeout(120) }
    await page.waitForTimeout(900)
    const subindo = await page.evaluate(cobertura)
    await page.screenshot({ path: path.join(R, "PAR-05", `r1-${rota.replace(/\//g, "_").slice(1)}-${w}-subindo.png`) })
    const m = { rota, largura: w, inicio, descendo, subindo, recolhe: descendo.coberto < inicio.coberto, volta: subindo.coberto > descendo.coberto, textoDescendoOk: descendo.textoPct >= 80 }
    cromo.medidas.push(m)
    console.log(`PAR-05 ${w} ${rota} início ${inicio.textoPct}% · descendo ${descendo.textoPct}% · subindo ${subindo.textoPct}% · recolhe=${m.recolhe} volta=${m.volta}`)
  }

  // ── PAR-06 ──
  const conjunto = async (nome, rota, abrir, raiz) => {
    await page.close(); const ctx2 = await nav.newContext({ viewport: { width: w, height: h }, hasTouch: movel, isMobile: movel }); page = await ctx2.newPage(); page.setDefaultTimeout(30000) // contexto limpo: sem posição de leitura salva
    try {
      await page.goto(BASE + rota, { waitUntil: "networkidle", timeout: 120000 })
      await page.waitForTimeout(700)
      if (abrir) await abrir()
      await page.waitForTimeout(700)
      const dados = await page.evaluate((sel) => {
        const r = sel ? document.querySelector(sel) : document
        if (!r) return null
        const vis = (e) => { const b = e.getBoundingClientRect(); return b.width > 1 && b.height > 1 && getComputedStyle(e).visibility !== "hidden" }
        const op = [...r.querySelectorAll("a[href], button, [role=menuitem], [role=option], [role=tab], option, summary")].filter(vis)
        const grupos = [...r.querySelectorAll("h2, h3, h4, [role=group], fieldset, details, [data-grupo], [class*='rotulo'], [role=separator], hr")].filter(vis)
        return { opcoes: op.length, nomes: op.map((e) => (e.getAttribute("aria-label") || e.innerText || "").trim().replace(/\s+/g, " ").slice(0, 40)), grupos: grupos.length, gruposNomes: grupos.map((e) => (e.innerText || e.getAttribute("aria-label") || e.tagName).trim().split("\n")[0].slice(0, 40)), busca: !!r.querySelector("input[type=search], [role=searchbox], input[placeholder*='Busc' i]") }
      }, raiz)
      const arq = `r1-${nome.replace(/[^\w]+/g, "_")}-${w}.png`
      await page.screenshot({ path: path.join(R, "PAR-06", arq) })
      const c = { nome, rota, largura: w, ...dados, ok: dados ? dados.opcoes <= 7 || dados.grupos >= 2 || dados.busca : null }
      hick.conjuntos.push(c)
      console.log(`PAR-06 ${w} ${nome}: ${dados?.opcoes} opções, ${dados?.grupos} grupos, busca=${dados?.busca}`)
    } catch (e) { hick.conjuntos.push({ nome, rota, largura: w, erro: e.message.split("\n")[0] }); console.log("PAR-06 erro", nome, e.message.split("\n")[0]) }
  }
  const tocar = async (loc) => (movel ? loc.tap() : loc.click())
  await conjunto("menu principal (home)", "/", movel ? () => tocar(page.getByRole("button", { name: "Menu" })) : null, movel ? "[role=dialog]" : "header nav")
  await conjunto("menu do leitor (página de leitura)", "/livro/01", () => tocar(page.getByRole("button", { name: "Menu" }).first()), "[role=dialog]")
  await conjunto("sumário livro", "/livro/01", () => tocar(page.locator("[data-controle=sumario]:visible").first()), "[role=dialog]")
  await conjunto("sumário bíblia", "/biblia/parte-03", () => tocar(page.locator("[data-controle=sumario]:visible").first()), "[role=dialog]")
  await conjunto("sumário contos", "/contos/amara", () => tocar(page.locator("[data-controle=sumario]:visible").first()), "[role=dialog]")
  await conjunto("Aa e outras ações", "/contos/amara", () => tocar(page.locator("[data-controle=tamanho]:visible").first()), "[role=dialog], [data-radix-popper-content-wrapper]")
  await conjunto("menu do admin", "/admin", null, "nav[aria-label=Admin]")
  await conjunto("lista de textos do admin (plano)", "/admin", null, "main")
  await conjunto("escolher obra (conexões)", "/admin/conexoes", null, "[data-slot=escolher-obra]")
  await conjunto("ferramentas do editor (aberto)", "/admin/texto/livro/01", () => tocar(page.getByRole("button", { name: "Mais ferramentas" }).first()), "[role=menu], [role=dialog]")
  await conjunto("barra do editor", "/admin/texto/livro/01", null, "[role=toolbar]")
  await conjunto("opções de publicar", "/admin/texto/livro/01", () => tocar(page.locator("[data-gatilho-publicar]").first()), "[role=dialog], [role=menu]")
  await conjunto("filtros leitoras", "/admin/leitoras", null, "main")
  await conjunto("personagens na home", "/", null, "main")
  await ctx.close()
}
await nav.close()
fs.writeFileSync(path.join(R, "PAR-05", "r1-cromo.json"), JSON.stringify(cromo, null, 2))
fs.writeFileSync(path.join(R, "PAR-06", "r1-hick.json"), JSON.stringify(hick, null, 2))
console.log("ok")
