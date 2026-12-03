// R6 · E4 (admin-estrutura): mede ADM-11, PAR-03, HIE-03 (prints do 1º viewport) nas telas do admin.
// Uso: MSYS_NO_PATHCONV=1 BASE=http://localhost:3000 node scripts/r6/medir-admin-e4.mjs [rotas,separadas,por,vírgula]
// Saída: koru-site/ux/evidencias/R6/ADM-11/medidas-e4.json + prints <rota>-<largura>.png; PAR-03/interativos-e4.json.
//
// Regras de contagem (PAR-03): interativo = a[href], button, input (não hidden), select, textarea, summary,
// [role=tab|button|switch|checkbox|radio|link] e [tabindex>=0] VISÍVEIS (caixa ≥ 2px, dentro do viewport, fora de
// [inert], sem visibility:hidden, não sr-only). Um widget composto com foco itinerante (role=toolbar) conta 1.
// O corpo editável do texto (contenteditable) é o conteúdo, não conta. Medido em cada "tela" de rolagem
// (passos de 1 viewport) e reportado o MÁXIMO.
import { chromium } from "playwright"
import fs from "node:fs"
import path from "node:path"

const BASE = process.env.BASE ?? "http://localhost:3000"
const ROTAS = process.argv[2]
  ? process.argv[2].split(",")
  : [
      "/admin",
      "/admin/texto/novo",
      "/admin/texto/contos/amara",
      "/admin/texto/contos/amara?parte=audio",
      "/admin/texto/contos/amara?parte=divulgar",
      "/admin/arquivo",
      "/admin/arquivo/imagens",
      "/admin/arquivo/imagens/personagem",
      "/admin/arquivo/configuracoes",
      "/admin/arquivo/conversas",
      "/admin/arquivo/ao-vivo",
    ]
const RAIZ = path.resolve(process.cwd(), "../ux/evidencias/R6")
const DIR_ADM = path.join(RAIZ, "ADM-11")
const DIR_PAR = path.join(RAIZ, "PAR-03")
fs.mkdirSync(DIR_ADM, { recursive: true })
fs.mkdirSync(DIR_PAR, { recursive: true })

const nomeArquivo = (r) => (r.replace(/^\/admin\/?/, "admin-").replace(/[/?=&]+/g, "-").replace(/-+$/, "") || "admin")

function medirNaPagina() {
  const vis = (el) => {
    if (el.closest("[inert]")) return false
    // conteúdo de <details> fechado não está à vista (só o summary)
    const d = el.closest("details")
    if (d && !d.open && !el.closest("summary")) return false
    if (el.checkVisibility && !el.checkVisibility({ contentVisibilityAuto: true, opacityProperty: true, visibilityProperty: true })) return false
    const cs = getComputedStyle(el)
    if (cs.visibility === "hidden" || cs.display === "none" || Number(cs.opacity) === 0) return false
    const r = el.getBoundingClientRect()
    if (r.width < 2 || r.height < 2) return false
    if (cs.clip && cs.clip !== "auto" && r.width <= 2) return false
    // sr-only
    if (cs.position === "absolute" && r.width <= 1 && r.height <= 1) return false
    return true
  }
  const SEL = 'a[href], button, input:not([type="hidden"]), select, textarea, summary, [role="tab"], [role="button"], [role="switch"], [role="checkbox"], [role="radio"], [role="link"], [tabindex]:not([tabindex="-1"])'
  const todos = [...document.querySelectorAll(SEL)].filter((el) => !el.isContentEditable && !el.closest('[contenteditable="true"]'))
  const unicos = new Set()
  const lista = []
  for (const el of todos) {
    if (!vis(el)) continue
    const tb = el.closest('[role="toolbar"]')
    const chave = tb ?? el
    // controles aninhados (botão dentro de link etc.) contam 1
    const pai = el.parentElement?.closest(SEL)
    if (pai && todos.includes(pai) && !tb) continue
    if (unicos.has(chave)) continue
    unicos.add(chave)
    const r = chave.getBoundingClientRect()
    const nome = (chave.getAttribute("aria-label") || chave.textContent || chave.getAttribute("placeholder") || chave.tagName).trim().replace(/\s+/g, " ").slice(0, 50)
    lista.push({ nome: tb ? `[toolbar] ${tb.getAttribute("aria-label") ?? ""}` : nome, top: Math.round(r.top + scrollY), bottom: Math.round(r.bottom + scrollY), fixo: ["fixed", "sticky"].includes(getComputedStyle(chave).position) || Boolean(chave.closest("header, [class*='sticky']")) })
  }
  return lista
}

function medirLayout() {
  const main = document.querySelector("#admin-conteudo")
  const raiz = main?.querySelector(".chega > *") ?? main
  const res = {}
  res.altura = document.documentElement.scrollHeight
  res.rolagemHorizontal = document.documentElement.scrollWidth > document.documentElement.clientWidth
  const h1 = [...document.querySelectorAll("h1")].find((h) => h.getBoundingClientRect().width > 2)
  if (h1) {
    const cs = getComputedStyle(h1)
    res.h1 = { texto: h1.textContent.trim().slice(0, 40), familia: cs.fontFamily.split(",")[0], peso: cs.fontWeight, tamanho: cs.fontSize }
  } else res.h1 = null
  // seções: filhos diretos do bloco da página com conteúdo visível; espaço entre eles
  const filhos = [...(raiz?.children ?? [])].filter((c) => {
    const r = c.getBoundingClientRect()
    return r.height > 0 && getComputedStyle(c).display !== "none" && !c.hasAttribute("hidden")
  })
  const gaps = []
  for (let i = 1; i < filhos.length; i++) {
    const a = filhos[i - 1].getBoundingClientRect()
    const b = filhos[i].getBoundingClientRect()
    if (b.top >= a.bottom - 1) gaps.push(Math.round(b.top - a.bottom))
  }
  res.espacosEntreSecoes = gaps
  // linhas de lista/tabela: li com link/summary/tr
  const linhas = [...main.querySelectorAll("li > a, summary, tbody tr, [data-slot='lista-textos'] li a")].filter((e) => e.getBoundingClientRect().height > 0)
  res.linhaMaisBaixa = linhas.length ? Math.round(Math.min(...linhas.map((e) => e.getBoundingClientRect().height))) : null
  res.linhasAbaixoDe48 = linhas.filter((e) => e.getBoundingClientRect().height < 47.5).map((e) => e.textContent.trim().slice(0, 30))
  // textos < 15px (visíveis, fora de sr-only)
  const pequenos = new Set()
  const walker = document.createTreeWalker(main, NodeFilter.SHOW_TEXT)
  let n
  while ((n = walker.nextNode())) {
    const t = n.textContent.trim()
    if (!t) continue
    const el = n.parentElement
    if (!el || el.closest("[inert], [aria-hidden='true'], [hidden], .sr-only, [data-slot='editor-docs'] .ProseMirror")) continue
    const r = el.getBoundingClientRect()
    if (r.width < 2 || r.height < 2) continue
    const fs = parseFloat(getComputedStyle(el).fontSize)
    if (fs < 15) pequenos.add(`${fs}px: ${t.slice(0, 30)}`)
  }
  res.textosAbaixoDe15 = [...pequenos].slice(0, 20)
  // margens negativas
  const neg = []
  for (const el of main.querySelectorAll("*")) {
    if (el.closest("[inert]") || el.classList.contains("sr-only")) continue
    const cs = getComputedStyle(el)
    for (const lado of ["marginTop", "marginBottom", "marginLeft", "marginRight"]) {
      if (parseFloat(cs[lado]) < -0.5) {
        neg.push(`${el.tagName.toLowerCase()}.${String(el.className?.baseVal ?? el.className).slice(0, 40)} ${lado}=${cs[lado]}`)
        break
      }
    }
  }
  res.margensNegativas = neg.slice(0, 10)
  // caracteres por linha dos parágrafos
  const largos = []
  for (const p of main.querySelectorAll("p, dd, li")) {
    if (p.closest("[inert], [hidden]")) continue
    const texto = p.textContent.trim()
    if (texto.length < 40 || p.querySelector("p, li, ul")) continue
    const range = document.createRange()
    range.selectNodeContents(p)
    const tops = new Set([...range.getClientRects()].map((r) => Math.round(r.top)))
    const nLinhas = Math.max(1, tops.size)
    const cpl = Math.round(texto.length / nLinhas)
    if (nLinhas === 1 ? texto.length > 75 : cpl > 75) largos.push(`${cpl} car/linha: ${texto.slice(0, 40)}`)
  }
  res.textosAcimaDe75 = largos.slice(0, 10)
  // ações primárias (visíveis na página inteira)
  res.primarias = [...document.querySelectorAll('[data-variant="primaria"]')].filter((b) => {
    if (b.closest("[inert], [hidden], [role='dialog']")) return false
    const r = b.getBoundingClientRect()
    return r.width > 2 && r.height > 2
  }).map((b) => b.textContent.trim().slice(0, 30))
  return res
}

const navegador = await chromium.launch({ channel: "chrome" })
const resultado = { data: new Date().toISOString(), rodada: "R6 rodada 1 (E4)", base: BASE, telas: {} }
for (const [w, h] of [
  [390, 844],
  [1440, 900],
]) {
  const pagina = await navegador.newPage({ viewport: { width: w, height: h } })
  const erros = []
  pagina.on("console", (m) => m.type() === "error" && erros.push(m.text().slice(0, 160)))
  pagina.on("pageerror", (e) => erros.push(`pageerror: ${String(e.message).split(String.fromCharCode(10))[0].slice(0, 160)}`))
  for (const rota of ROTAS) {
    erros.length = 0
    let status = 0
    try {
      const r = await pagina.goto(BASE + rota, { waitUntil: "networkidle", timeout: 60000 })
      status = r?.status() ?? 0
    } catch (e) {
      resultado.telas[`${rota} @${w}`] = { erro: String(e).slice(0, 200) }
      continue
    }
    await pagina.addStyleTag({ content: "*{transition:none!important;animation:none!important}" })
    await pagina.waitForTimeout(1200)
    const shot = path.join(DIR_ADM, `${nomeArquivo(rota)}-${w}.png`)
    await pagina.screenshot({ path: shot })
    const layout = await pagina.evaluate(medirLayout)
    // interativos por viewport, em cada passo de rolagem
    const porTela = []
    const passos = Math.min(12, Math.ceil(layout.altura / h))
    for (let i = 0; i < passos; i++) {
      await pagina.evaluate((y) => window.scrollTo(0, y), i * h)
      await pagina.waitForTimeout(150)
      const lista = await pagina.evaluate(medirNaPagina)
      const y0 = i * h
      const naTela = await pagina.evaluate(() => scrollY)
      const visiveis = lista.filter((x) => {
        const top = x.top - naTela
        const bottom = x.bottom - naTela
        return bottom > 0 && top < h
      })
      porTela.push({ y: y0, n: visiveis.length, itens: visiveis.map((v) => v.nome) })
    }
    await pagina.evaluate(() => window.scrollTo(0, 0))
    const max = porTela.reduce((a, b) => (b.n > a.n ? b : a), { n: 0 })
    resultado.telas[`${rota} @${w}`] = {
      status,
      ...layout,
      interativosMax: max.n,
      interativosNaTelaMax: max.itens,
      interativosPorTela: porTela.map((p) => p.n),
      errosConsole: [...erros],
      print: path.relative(RAIZ, shot).replace(/\\/g, "/"),
    }
    const t = resultado.telas[`${rota} @${w}`]
    console.log(
      `${w} ${rota.padEnd(42)} ${status} alt=${t.altura} int(max)=${t.interativosMax} prim=${t.primarias.length} gaps=${JSON.stringify(t.espacosEntreSecoes)} linhaMin=${t.linhaMaisBaixa} <15px=${t.textosAbaixoDe15.length} >75car=${t.textosAcimaDe75.length} neg=${t.margensNegativas.length} hscroll=${t.rolagemHorizontal} err=${erros.length}`
    )
  }
  await pagina.close()
}
await navegador.close()
fs.writeFileSync(path.join(DIR_ADM, "medidas-e4.json"), JSON.stringify(resultado, null, 2))
const par = Object.fromEntries(Object.entries(resultado.telas).map(([k, v]) => [k, { interativosMax: v.interativosMax, itens: v.interativosNaTelaMax, porTela: v.interativosPorTela, primarias: v.primarias }]))
fs.writeFileSync(path.join(DIR_PAR, "interativos-e4.json"), JSON.stringify({ data: resultado.data, rodada: resultado.rodada, limite: 12, telas: par }, null, 2))
