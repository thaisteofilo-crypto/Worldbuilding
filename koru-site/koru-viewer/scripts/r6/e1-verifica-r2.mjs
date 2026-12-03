// R6 · E1 rodada 2: verificação dos pontos reprovados da área de leitura (E1).
// Uso: MSYS_NO_PATHCONV=1 BASE=http://localhost:3000 node scripts/r6/e1-verifica-r2.mjs
// Saída: koru-site/ux/evidencias/R6/E1-r2/verifica-r2.json (+ prints em E1-r2/verifica/).
// Mede, nas larguras pedidas por critério:
//  TIP-05  /biblia/parte-02 sem front-matter cru ("title:", "status:") no corpo;
//  HEU-14  remissões "Parte N" sempre com 2 dígitos no corpo das partes da Bíblia;
//  RESP-02 links isolados (células de tabela do glossário de lugares, "Ler a parte completa" no /mundo) ≥ 44px (320–1440);
//  A11Y-11 axe nas fichas com "Conexões" aberta (0 serious/critical; label-content-name-mismatch);
//  A11Y-12 glossário: Esc devolve o foco ao termo (390 e 1440);
//  PAR-01  retomada: aviso sem cobrir o parágrafo e cromo visível;
//  CTL-01  caixa de controles: largura e posição do "Aa" iguais nas 4 leituras;
//  HEU-13  fim do epílogo com próximo passo; UI-01 CTA da ficha sem nada por cima (390);
//  console.error por rota.
import { chromium } from "playwright"
import AxeBuilder from "@axe-core/playwright"
import fs from "node:fs"
import path from "node:path"

const BASE = process.env.BASE ?? "http://localhost:3000"
const RAIZ = path.resolve(process.cwd(), "../ux/evidencias/R6/E1-r2")
const SHOTS = path.join(RAIZ, "verifica")
fs.mkdirSync(SHOTS, { recursive: true })
const r = { data: new Date().toISOString(), rodada: "R6-2 (E1)", base: BASE, falhas: [] }
const falha = (m) => { r.falhas.push(m); console.log("FALHA", m) }
const b = await chromium.launch({ channel: "chrome" })
const nova = async (w, h = 900) => {
  const ctx = await b.newContext({ viewport: { width: w, height: h } })
  const p = await ctx.newPage()
  p.erros = []
  p.on("console", (m) => m.type() === "error" && p.erros.push(m.text().slice(0, 160)))
  return { ctx, p }
}
const ir = (p, rota) => p.goto(BASE + rota, { waitUntil: "networkidle", timeout: 90000 })

// TIP-05 + HEU-14
{
  const { ctx, p } = await nova(390)
  r.biblia = {}
  for (const parte of ["parte-00", "parte-01", "parte-02", "parte-03", "parte-04", "parte-05", "parte-06", "parte-07", "parte-08", "glossario-de-koru", "glossario-de-lugares", "manifesto"]) {
    await ir(p, `/biblia/${parte}`)
    const m = await p.evaluate(() => {
      const corpo = document.querySelector('[data-slot="leitura-corpo"]')
      const texto = corpo?.innerText ?? ""
      return {
        frontMatter: /(^|\n)\s*(title|status):\s/.test(texto),
        parteUmDigito: (texto.match(/\b(Parte|PARTE) \d(?!\d)/g) ?? []).slice(0, 5),
        parteDoisDigitos: (texto.match(/\b(Parte|PARTE) \d\d/g) ?? []).length,
        diagramas: [...document.querySelectorAll("[data-diagrama]")].map((d) => {
          const pre = d.querySelector("pre")
          return { quebra: getComputedStyle(pre).whiteSpace, fonte: getComputedStyle(pre).fontFamily.split(",")[0], rolavel: d.scrollWidth > d.clientWidth, foco: d.tabIndex, nome: d.getAttribute("aria-label") }
        }),
      }
    })
    r.biblia[parte] = m
    if (m.frontMatter) falha(`TIP-05 /biblia/${parte}: front-matter cru no corpo`)
    if (m.parteUmDigito.length) falha(`HEU-14 /biblia/${parte}: ${m.parteUmDigito.join(", ")}`)
    for (const d of m.diagramas) if (d.quebra !== "pre") falha(`TIP-05 /biblia/${parte}: diagrama quebra linha (${d.quebra})`)
    if (p.erros.length) falha(`BP-01 /biblia/${parte}@390 console: ${p.erros.splice(0).join(" ; ")}`)
  }
  await p.screenshot({ path: path.join(SHOTS, "biblia-manifesto-390.png") })
  await ir(p, "/biblia/parte-02")
  await p.locator("[data-diagrama]").first().scrollIntoViewIfNeeded()
  await p.screenshot({ path: path.join(SHOTS, "biblia-parte-02-diagrama-390.png") })
  await ctx.close()
}

// RESP-02
r.alvos = {}
for (const w of [320, 390, 768, 1024, 1440]) {
  const { ctx, p } = await nova(w)
  await ir(p, "/biblia/glossario-de-lugares")
  const celulas = await p.evaluate(() =>
    [...document.querySelectorAll('[data-slot="leitura-corpo"] td a')].filter((a) => a.getBoundingClientRect().width > 0).map((a) => Math.round(a.getBoundingClientRect().height))
  )
  await ir(p, "/mundo")
  const parteCompleta = await p.evaluate(() => {
    const a = [...document.querySelectorAll("a")].find((x) => x.textContent.includes("Ler a parte completa"))
    return a ? Math.round(a.getBoundingClientRect().height) : null
  })
  r.alvos[w] = { linksEmCelulas: celulas.length, menorCelula: celulas.length ? Math.min(...celulas) : null, parteCompleta }
  if (celulas.some((h) => h < 44)) falha(`RESP-02 @${w}: link em célula com ${Math.min(...celulas)}px`)
  if (parteCompleta !== null && parteCompleta < 44) falha(`RESP-02 @${w}: "Ler a parte completa" com ${parteCompleta}px`)
  await ctx.close()
}

// A11Y-11 fichas com Conexões aberta + UI-01 CTA
r.fichas = {}
for (const w of [390, 1440]) {
  const { ctx, p } = await nova(w, w === 390 ? 844 : 900)
  for (const nome of ["amara", "temiku", "oruku", "beku", "obaru", "kemdi", "temi", "orike", "kairo"]) {
    const resp = await ir(p, `/personagens/${nome}`)
    if (resp?.status() !== 200) { r.fichas[`${nome}@${w}`] = { status: resp?.status() }; continue }
    const conexoes = p.locator("summary", { hasText: "Conexões" })
    if (await conexoes.count()) { await conexoes.click(); await p.waitForTimeout(350) }
    const axe = await new AxeBuilder({ page: p }).analyze()
    const graves = axe.violations.filter((v) => v.impact === "serious" || v.impact === "critical").map((v) => `${v.id}(${v.nodes.length})`)
    const cta = await p.evaluate(() => {
      const a = [...document.querySelectorAll("main a")].find((x) => x.textContent.startsWith("Ler o conto de"))
      if (!a) return null
      const q = a.getBoundingClientRect()
      const pts = [[q.left + 6, q.top + q.height / 2], [q.right - 6, q.top + q.height / 2], [q.left + q.width / 2, q.top + 4], [q.left + q.width / 2, q.bottom - 4]]
      return { top: Math.round(q.top), bottom: Math.round(q.bottom), coberto: pts.some(([x, y]) => { const e = document.elementFromPoint(x, y); return e && !a.contains(e) }) }
    })
    const h1 = await p.evaluate(() => Math.round(document.querySelector("h1").getBoundingClientRect().top))
    r.fichas[`${nome}@${w}`] = { graves, h1, cta }
    if (graves.length) falha(`A11Y-11 /personagens/${nome}@${w}: ${graves.join(", ")}`)
    if (cta?.coberto) falha(`UI-01 /personagens/${nome}@${w}: CTA coberto`)
    if (p.erros.length) falha(`BP-01 /personagens/${nome}@${w} console: ${p.erros.splice(0).join(" ; ")}`)
  }
  await ir(p, "/personagens/amara")
  await p.screenshot({ path: path.join(SHOTS, `ficha-amara-${w}.png`) })
  await ctx.close()
}

// A11Y-12 glossário: Esc devolve o foco ao termo
r.glossario = {}
for (const w of [390, 1440]) {
  const { ctx, p } = await nova(w)
  await ir(p, "/contos/amara")
  const termo = p.locator("[data-glossario-termo]").first()
  await termo.scrollIntoViewIfNeeded()
  const nomeTermo = await termo.getAttribute("data-glossario-termo")
  await termo.focus()
  await p.keyboard.press("Enter")
  await p.waitForSelector('[role="dialog"]', { timeout: 8000 })
  await p.waitForTimeout(300)
  await p.keyboard.press("Escape")
  await p.waitForTimeout(500)
  const foco = await p.evaluate(() => ({ tag: document.activeElement?.tagName, termo: document.activeElement?.getAttribute("data-glossario-termo") }))
  r.glossario[w] = { nomeTermo, foco }
  if (foco.termo !== nomeTermo) falha(`A11Y-12 glossário @${w}: foco em ${foco.tag}`)
  await ctx.close()
}

// PAR-01 retomada
r.retomada = {}
for (const w of [390, 1440]) {
  const { ctx, p } = await nova(w, w === 390 ? 844 : 900)
  await ir(p, "/contos/amara")
  await p.evaluate(() => {
    localStorage.setItem("koru:leitura:v1", JSON.stringify({ "contos/amara": { slug: "contos/amara", paragrafo: "p-12", pct: 0.3, audioT: null, atualizadoEm: new Date().toISOString() } }))
  })
  await ir(p, "/contos/amara")
  await p.waitForSelector('[data-slot="aviso-retomada"]', { timeout: 8000 }).catch(() => null)
  await p.waitForTimeout(600)
  const m = await p.evaluate(() => {
    const aviso = document.querySelector('[data-slot="aviso-retomada"]')?.getBoundingClientRect()
    const par = document.getElementById("p-12")?.getBoundingClientRect()
    const caixa = document.querySelector('[data-slot="controles-leitura"]')
    const cab = document.querySelector('[data-slot="site-header"]')?.getBoundingClientRect()
    return {
      aviso: aviso ? { top: Math.round(aviso.top), bottom: Math.round(aviso.bottom) } : null,
      paragrafoTop: par ? Math.round(par.top) : null,
      cromoOculto: document.documentElement.hasAttribute("data-cromo-oculto"),
      caixaOpacidade: caixa ? getComputedStyle(caixa).opacity : null,
      cabecalhoTop: cab ? Math.round(cab.top) : null,
    }
  })
  await p.screenshot({ path: path.join(SHOTS, `retomada-${w}.png`) })
  r.retomada[w] = m
  if (!m.aviso) falha(`PAR-01 @${w}: aviso não apareceu`)
  else if (m.paragrafoTop !== null && m.paragrafoTop < m.aviso.bottom) falha(`PAR-01 @${w}: aviso (até y=${m.aviso.bottom}) cobre o parágrafo (y=${m.paragrafoTop})`)
  if (m.cromoOculto || m.caixaOpacidade !== "1") falha(`PAR-01 @${w}: cromo escondido na retomada`)
  await ctx.close()
}

// CTL-01 caixa: largura e x do Aa iguais
r.caixa = {}
for (const w of [390, 1440]) {
  const { ctx, p } = await nova(w)
  const linhas = []
  for (const rota of ["/livro/01", "/contos/amara", "/biblia/parte-01", "/mundo"]) {
    await ir(p, rota)
    await p.waitForTimeout(300)
    linhas.push(await p.evaluate(() => {
      const c = document.querySelector('[data-slot="controles-leitura"]').getBoundingClientRect()
      const aa = document.querySelector('[data-controle="tamanho"]').getBoundingClientRect()
      const ouvir = document.querySelector('[data-controle="ouvir"]').getBoundingClientRect()
      return { largura: Math.round(c.width), ouvir: Math.round(ouvir.width), aaRelativo: Math.round(aa.left - c.left) }
    }))
  }
  r.caixa[w] = linhas
  const larguras = new Set(linhas.map((l) => l.largura)), aa = new Set(linhas.map((l) => l.aaRelativo))
  if (larguras.size > 1 || aa.size > 1) falha(`CTL-01 @${w}: caixa muda (${JSON.stringify(linhas)})`)
  await ctx.close()
}

// HEU-13 / FLX-01 fim do epílogo
{
  const { ctx, p } = await nova(390)
  await ir(p, "/livro/epilogo")
  const fim = await p.evaluate(() => {
    const f = document.querySelector('[data-slot="fim-de-texto"]')
    return { frase: f?.querySelector('[data-slot="fim-frase"]')?.textContent, proximo: f?.querySelector('[data-slot="proximo"]')?.getAttribute("href") ?? null }
  })
  r.epilogo = fim
  if (!fim.proximo) falha("HEU-13 fim do epílogo sem próximo passo")
  else {
    const st = (await p.goto(BASE + fim.proximo, { waitUntil: "domcontentloaded" }))?.status()
    r.epilogo.status = st
    if (st !== 200) falha(`FLX-01 epílogo → ${fim.proximo} responde ${st}`)
  }
  await ctx.close()
}

await b.close()
fs.writeFileSync(path.join(RAIZ, "verifica-r2.json"), JSON.stringify(r, null, 1))
console.log(JSON.stringify({ falhas: r.falhas.length, caixa: r.caixa, retomada: r.retomada, glossario: r.glossario, alvos: r.alvos, epilogo: r.epilogo }, null, 1))
