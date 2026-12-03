// R6 CTL-01 / CTL-02 / PAR-02 / PAR-05 (E2, controles de leitura).
// Uso: MSYS_NO_PATHCONV=1 BASE=http://localhost:3000 OUT=../ux/evidencias/R6/CTL-01 node scripts/r6/ctl01-controles-leitura.mjs
// Mede, em 390x844 e 1440x900, nas 4 leituras (livro, conto, bíblia, mundo):
//  1. assinatura estrutural do DOM da caixa [data-slot=controles-leitura] (tags, roles, data-slot,
//     aria-* de estrutura; sem texto variável) e o diff entre os 4 tipos;
//  2. interativos visíveis no 1º viewport fora do corpo do texto (cabeçalho + controles);
//  3. alvos < 44px, rótulos acessíveis;
//  4. A+ escala h1/corpo, anuncia o tamanho e persiste entre páginas e recarregamentos;
//  5. cromo recolhe ao rolar para baixo (texto >= 80% da altura) e volta ao subir;
//  6. T4/T5/T7 (toques), foco preso no sheet/popover e devolvido ao gatilho.
import { chromium } from "playwright"
import fs from "node:fs"
import path from "node:path"

const base = process.env.BASE ?? "http://localhost:3000"
const out = process.env.OUT ?? "../ux/evidencias/R6/CTL-01"
fs.mkdirSync(out, { recursive: true })
const rotas = { livro: "/livro/01", conto: "/contos/amara", biblia: "/biblia/parte-01", mundo: "/mundo" }
const VIEWPORTS = [
  [390, 844],
  [1440, 900],
]

const b = await chromium.launch({ channel: "chrome" })
// dev server com outros agentes editando: "load" + a caixa montada (networkidle pode não chegar)
const ir = async (p, url) => {
  await p.goto(base + url, { waitUntil: "load", timeout: 90000 })
  await p.waitForSelector('[data-slot="controles-leitura"]', { timeout: 60000 })
  await p.waitForTimeout(700)
}
const rel = { data: new Date().toISOString(), rodada: "R6", base, viewports: {} }
let falhas = []
const falhar = (m) => falhas.push(m)

// Interativos visíveis no viewport, fora do corpo do texto e do rodapé/fim.
const contarInterativos = () => {
  const sel = 'a[href], button, input, select, textarea, [role=button], [role=link], [tabindex]:not([tabindex="-1"])'
  const lista = []
  for (const e of document.querySelectorAll(sel)) {
    if (e.closest('[data-slot="leitura-corpo"], [data-slot="fim-de-texto"], footer, [aria-hidden="true"], [inert]')) continue
    if (e.closest("nextjs-portal")) continue
    const cs = getComputedStyle(e)
    if (cs.visibility === "hidden" || cs.display === "none" || Number(cs.opacity) === 0) continue
    const r = e.getBoundingClientRect()
    if (r.width < 2 || r.height < 2) continue
    if (r.bottom <= 0 || r.top >= innerHeight || r.right <= 0 || r.left >= innerWidth) continue
    // coberto/recortado por ancestral com overflow ou opacidade 0
    let p = e.parentElement
    let oculto = false
    while (p) {
      const pc = getComputedStyle(p)
      if (Number(pc.opacity) === 0 || pc.visibility === "hidden") oculto = true
      p = p.parentElement
    }
    if (oculto) continue
    const x = Math.min(innerWidth - 1, Math.max(0, r.left + r.width / 2))
    const y = Math.min(innerHeight - 1, Math.max(0, r.top + r.height / 2))
    const topo = document.elementFromPoint(x, y)
    // o selo de erros do next dev (nextjs-portal) não existe para a leitora
    if (topo && topo.tagName !== "NEXTJS-PORTAL" && !e.contains(topo) && !topo.contains(e)) continue
    lista.push({
      nome: (e.getAttribute("aria-label") || e.textContent || "").trim().replace(/\s+/g, " ").slice(0, 40),
      w: Math.round(r.width),
      h: Math.round(r.height),
      slot: e.closest("[data-slot]")?.getAttribute("data-slot") ?? "",
    })
  }
  return lista
}

// Assinatura estrutural: tags, roles e data-slot; aria-label normalizado (sem nome da obra).
const assinatura = () => {
  const caixas = [...document.querySelectorAll('[data-slot="controles-leitura"]')].filter((c) => {
    const r = c.getBoundingClientRect()
    return r.width > 0 && r.height > 0 && getComputedStyle(c).visibility !== "hidden"
  })
  const ass = (el, n = 0) => {
    const attrs = ["role", "data-slot", "data-controle", "aria-haspopup", "type"]
      .map((a) => (el.hasAttribute(a) ? `${a}=${el.getAttribute(a)}` : ""))
      .filter(Boolean)
      .join(",")
    const filhos = [...el.children].filter((c) => c.tagName !== "SCRIPT").map((c) => ass(c, n + 1))
    return `${"  ".repeat(n)}${el.tagName.toLowerCase()}[${attrs}]\n${filhos.join("")}`
  }
  return { n: caixas.length, dom: caixas.map((c) => ass(c)).join("\n---\n") }
}

for (const [w, h] of VIEWPORTS) {
  const vp = `${w}`
  rel.viewports[vp] = {}
  const ctx = await b.newContext({ viewport: { width: w, height: h } })
  const p = await ctx.newPage()
  const erros = []
  p.on("console", (m) => {
    if (m.type() !== "error") return
    const t = m.text()
    erros.push(`${p.url()} :: ${t.slice(0, 160)} … ${t.length > 400 ? t.slice(-700) : ""}`)
  })
  p.on("pageerror", (e) => erros.push(`${p.url()} :: ${String(e.stack ?? e).slice(0, 2500)}`))
  const assinaturas = {}
  for (const [tipo, url] of Object.entries(rotas)) {
    const r = {}
    await ir(p, url)
    await p.evaluate(() => {
      try {
        localStorage.removeItem("koru:texto")
      } catch {}
    })
    await p.reload({ waitUntil: "load" })
    await p.waitForSelector('[data-slot="controles-leitura"]')
    await p.waitForTimeout(800)
    const a = await p.evaluate(assinatura)
    r.caixas = a.n
    assinaturas[tipo] = a.dom
    if (a.n !== 1) falhar(`${vp} ${tipo}: ${a.n} caixas visíveis (esperado 1)`)
    const ints = await p.evaluate(contarInterativos)
    r.interativos = ints
    r.nInterativos = ints.length
    if (ints.length > 6) falhar(`${vp} ${tipo}: ${ints.length} interativos no 1º viewport (> 6)`)
    const pequenos = ints.filter((i) => i.slot.includes("controles") && (i.w < 44 || i.h < 44))
    if (pequenos.length) falhar(`${vp} ${tipo}: alvos < 44px ${JSON.stringify(pequenos)}`)
    await p.screenshot({ path: path.join(out, `${tipo}-${vp}-topo.png`) })

    // Rótulos acessíveis dos controles
    const semNome = await p.evaluate(() =>
      [...document.querySelectorAll('[data-slot="controles-leitura"] button')]
        .filter((e) => e.getBoundingClientRect().width > 0)
        .filter((e) => !(e.getAttribute("aria-label") || e.textContent || "").trim()).length
    )
    if (semNome) falhar(`${vp} ${tipo}: ${semNome} botões sem nome`)

    // Ordem dos controles
    r.ordem = await p.evaluate(() =>
      [...document.querySelectorAll('[data-slot="controles-leitura"] [data-controle]')]
        .filter((e) => e.getBoundingClientRect().width > 0)
        .map((e) => e.getAttribute("data-controle"))
    )

    // T4: ouvir (ou ver "Áudio em breve") em <= 1 toque: o controle está à vista com estado.
    r.ouvir = await p.evaluate(() => {
      const e = document.querySelector('[data-slot="controles-leitura"] [data-controle="ouvir"]')
      if (!e) return null
      const r = e.getBoundingClientRect()
      return { texto: (e.textContent || "").trim().replace(/\s+/g, " "), visivel: r.width > 0 && r.top < innerHeight }
    })
    if (!r.ouvir?.visivel) falhar(`${vp} ${tipo}: controle Ouvir não visível`)

    // T5: aumentar a letra: toque 1 = "Tamanho da letra", toque 2 = A+.
    const h1Antes = await p.evaluate(() => parseFloat(getComputedStyle(document.querySelector("h1")).fontSize))
    const pAntes = await p.evaluate(() =>
      parseFloat(getComputedStyle(document.querySelector('[data-slot="leitura-corpo"] p')).fontSize)
    )
    let toques = 0
    await p.locator('[data-slot="controles-leitura"] [data-controle="tamanho"]').first().click()
    toques++
    const aMais = p.getByRole("button", { name: /aumentar/i }).first()
    await aMais.waitFor({ state: "visible", timeout: 5000 })
    // foco entra no popover
    const focoDentro = await p.evaluate(() => !!document.activeElement?.closest("[data-slot=popover-tamanho]"))
    if (!focoDentro) falhar(`${vp} ${tipo}: foco não entrou no popover de tamanho`)
    await aMais.click()
    toques++
    await p.waitForTimeout(150)
    r.t5Toques = toques
    const anuncio = await p.evaluate(() =>
      [...document.querySelectorAll('[data-slot="tamanho-atual"]')].map((e) => e.textContent?.trim())
    )
    r.anuncioTamanho = anuncio
    if (!anuncio.some((t) => /110/.test(t ?? ""))) falhar(`${vp} ${tipo}: tamanho atual não anunciado (${anuncio})`)
    const h1Depois = await p.evaluate(() => parseFloat(getComputedStyle(document.querySelector("h1")).fontSize))
    const pDepois = await p.evaluate(() =>
      parseFloat(getComputedStyle(document.querySelector('[data-slot="leitura-corpo"] p')).fontSize)
    )
    r.escala = { h1Antes, h1Depois, pAntes, pDepois }
    if (!(h1Depois > h1Antes * 1.05)) falhar(`${vp} ${tipo}: h1 não escalou (${h1Antes} -> ${h1Depois})`)
    if (!(pDepois > pAntes * 1.05)) falhar(`${vp} ${tipo}: corpo não escalou (${pAntes} -> ${pDepois})`)
    await p.keyboard.press("Escape")
    await p.waitForTimeout(250)
    const focoDevolvido = await p.evaluate(
      () => document.activeElement?.getAttribute("data-controle") === "tamanho"
    )
    if (!focoDevolvido) falhar(`${vp} ${tipo}: foco não voltou ao gatilho do tamanho`)
    // persiste no recarregamento
    await p.reload({ waitUntil: "load" })
    await p.waitForSelector('[data-slot="controles-leitura"]')
    await p.waitForTimeout(800)
    const pRecarga = await p.evaluate(() =>
      parseFloat(getComputedStyle(document.querySelector('[data-slot="leitura-corpo"] p')).fontSize)
    )
    r.persisteRecarga = Math.abs(pRecarga - pDepois) < 0.5
    if (!r.persisteRecarga) falhar(`${vp} ${tipo}: tamanho não persistiu no recarregamento (${pRecarga} vs ${pDepois})`)

    // T7: sumário em <= 2 toques: abrir "Sumário" (1) e escolher um item (2).
    await p.evaluate(() => window.scrollTo(0, 0))
    await p.waitForTimeout(300)
    await p.locator('[data-slot="controles-leitura"] [data-controle="sumario"]').first().click()
    const dialogo = p.getByRole("dialog").first()
    await dialogo.waitFor({ state: "visible", timeout: 5000 })
    await p.waitForTimeout(400)
    const focoNoDialogo = await p.evaluate(() => !!document.activeElement?.closest("[role=dialog]"))
    if (!focoNoDialogo) falhar(`${vp} ${tipo}: foco não entrou no sumário`)
    // foco preso: 30 Tabs não saem do diálogo
    let escapou = false
    for (let i = 0; i < 30; i++) {
      await p.keyboard.press("Tab")
      if (!(await p.evaluate(() => !!document.activeElement?.closest("[role=dialog]")))) escapou = true
    }
    if (escapou) falhar(`${vp} ${tipo}: foco escapou do sumário`)
    await p.screenshot({ path: path.join(out, `${tipo}-${vp}-sumario.png`) })
    const itens = dialogo.locator("a[href], button[data-item-sumario]")
    r.itensSumario = await itens.count()
    await p.keyboard.press("Escape")
    await p.waitForTimeout(400)
    const focoVolta = await p.evaluate(() => document.activeElement?.getAttribute("data-controle"))
    if (focoVolta !== "sumario") falhar(`${vp} ${tipo}: foco não voltou ao Sumário (${focoVolta})`)
    if (r.itensSumario > 1) {
      await p.locator('[data-slot="controles-leitura"] [data-controle="sumario"]').first().click()
      await dialogo.waitFor({ state: "visible" })
      await p.waitForTimeout(300)
      const y0 = await p.evaluate(() => scrollY)
      await dialogo.locator("a[href], button[data-item-sumario]").nth(1).click()
      // seção (rola) ou capítulo (navega): espera até 20 s (o next dev compila a rota na 1ª visita)
      const moveu = await p
        .waitForFunction(([y, u]) => scrollY !== y || location.pathname !== u, [y0, url], { timeout: 20000 })
        .then(() => true)
        .catch(() => false)
      r.t7 = { toques: 2, moveu, destino: new URL(p.url()).pathname }
      if (!r.t7.moveu) falhar(`${vp} ${tipo}: escolher item do sumário não levou a lugar algum`)
      if (!p.url().endsWith(url)) await ir(p, url)
    }

    // PAR-05: rolar para baixo recolhe o cromo; texto >= 80% da altura.
    await p.evaluate(() => window.scrollTo(0, 0))
    await p.waitForTimeout(300)
    for (let i = 0; i < 6; i++) {
      await p.mouse.wheel(0, 250)
      await p.waitForTimeout(80)
    }
    await p.waitForTimeout(700)
    const leitura = await p.evaluate(() => {
      // área livre de cromo: maior faixa vertical sem cabeçalho/caixa de controles visíveis sobrepondo a coluna
      const col = document.querySelector('[data-slot="leitura-corpo"]').getBoundingClientRect()
      const cromo = [...document.querySelectorAll('header, [data-slot="controles-leitura"], [data-slot="flutuantes-leitura"]')]
        .map((e) => ({ e, r: e.getBoundingClientRect(), cs: getComputedStyle(e) }))
        .filter(({ r, cs }) => r.height > 0 && cs.visibility !== "hidden" && Number(cs.opacity) > 0.05)
        .filter(({ r }) => r.bottom > 0 && r.top < innerHeight && r.right > col.left && r.left < col.right)
        .map(({ r }) => [Math.max(0, r.top), Math.min(innerHeight, r.bottom)])
      const ocupado = cromo.reduce((s, [a, z]) => s + (z - a), 0)
      return { ocupado, fracaoTexto: (innerHeight - ocupado) / innerHeight, oculto: document.documentElement.hasAttribute("data-cromo-oculto") }
    })
    r.rolandoParaBaixo = leitura
    if (leitura.fracaoTexto < 0.8) falhar(`${vp} ${tipo}: texto ocupa ${(leitura.fracaoTexto * 100).toFixed(0)}% ao rolar`)
    await p.screenshot({ path: path.join(out, `${tipo}-${vp}-lendo.png`) })
    await p.mouse.wheel(0, -200)
    await p.waitForTimeout(700)
    r.voltaAoSubir = await p.evaluate(() => !document.documentElement.hasAttribute("data-cromo-oculto"))
    if (!r.voltaAoSubir) falhar(`${vp} ${tipo}: cromo não voltou ao subir`)

    // limpa a preferência para o próximo tipo, mas antes confere persistência entre páginas
    rel.viewports[vp][tipo] = r
  }
  // persistência entre páginas: grava A+ no livro e confere no conto
  await ir(p, rotas.livro)
  await p.evaluate(() => {
    try {
      localStorage.setItem("koru:texto", "3")
    } catch {}
  })
  await ir(p, rotas.conto)
  const rotulo = await p.evaluate(() => document.querySelector('[data-slot="controles-leitura"] [data-slot="tamanho-atual"]')?.textContent)
  const escalaConto = await p.evaluate(() =>
    getComputedStyle(document.querySelector('[data-slot="leitura-shell"]')).getPropertyValue("--escala").trim()
  )
  rel.viewports[vp].entrePaginas = { rotulo, escalaConto }
  if (escalaConto !== "1.2") falhar(`${vp}: escala não persistiu entre páginas (${escalaConto})`)
  await p.evaluate(() => {
    try {
      localStorage.removeItem("koru:texto")
    } catch {}
  })

  // reduced motion
  await p.emulateMedia({ reducedMotion: "reduce" })
  await ir(p, rotas.livro)
  const transf = await p.evaluate(() => {
    const e = document.querySelector('[data-slot="controles-leitura"]')
    return e ? getComputedStyle(e).transitionProperty : null
  })
  rel.viewports[vp].reducedMotionTransicao = transf
  if (transf && /transform|translate/.test(transf)) falhar(`${vp}: reduced motion ainda anima deslocamento`)
  await p.emulateMedia({ reducedMotion: "no-preference" })

  // diff estrutural entre os 4 tipos
  const ref = assinaturas.livro
  const diffs = {}
  for (const [t, s] of Object.entries(assinaturas)) diffs[t] = s === ref ? 0 : 1
  rel.viewports[vp].diffEstrutural = diffs
  rel.viewports[vp].assinaturaLivro = ref
  for (const [t, d] of Object.entries(diffs)) if (d) falhar(`${vp}: DOM da caixa em ${t} difere do livro\n${assinaturas[t]}\n vs \n${ref}`)
  // Erros de compilação/hidratação de telas de outros donos (admin em edição, lista do /mundo)
  // ficam registrados à parte; os da caixa (controles, sumário, áudio, chat) derrubam o teste.
  const MEUS = /controles-leitura|cromo-leitura|sumario|ajuste-texto|painel-leitura|mini-player|audio|chat|Popover|Sheet/i
  const meus = erros.filter((e) => MEUS.test(e) && !/components\/admin|app\/admin/.test(e))
  rel.viewports[vp].errosConsole = { meus, outros: erros.filter((e) => !meus.includes(e)).map((e) => e.slice(0, 300)) }
  if (meus.length) falhar(`${vp}: erros no console da caixa: ${meus.join(" | ")}`)
  await ctx.close()
}

// mesma aparência em 390 e 1440: assinatura igual
if (rel.viewports["390"].assinaturaLivro !== rel.viewports["1440"].assinaturaLivro)
  falhar("DOM da caixa difere entre 390 e 1440")

rel.falhas = falhas
fs.writeFileSync(path.join(out, "medidas.json"), JSON.stringify(rel, null, 2))
await b.close()
console.log(JSON.stringify({ falhas, resumo: Object.fromEntries(Object.entries(rel.viewports).map(([v, o]) => [v, Object.fromEntries(Object.entries(o).filter(([k]) => Object.keys(rotas).includes(k)).map(([k, x]) => [k, { n: x.nInterativos, ordem: x.ordem, ouvir: x.ouvir?.texto, texto: x.rolandoParaBaixo?.fracaoTexto?.toFixed(2) }]))])) }, null, 2))
process.exit(falhas.length ? 1 : 0)
