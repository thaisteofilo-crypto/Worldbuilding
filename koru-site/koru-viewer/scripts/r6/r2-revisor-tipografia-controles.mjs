// R6 · Revisor R2 rodada 1: TIP-01..06, CTL-01, CTL-02 (medição independente dos executores).
// Uso (Git Bash): MSYS_NO_PATHCONV=1 BASE=http://localhost:3000 OUT=../ux/evidencias/R6/R2-revisao node scripts/r6/r2-revisor-tipografia-controles.mjs
// Saída: OUT/medidas.json + prints do 1º viewport.
import { chromium } from "playwright"
import fs from "node:fs"
import path from "node:path"

const base = process.env.BASE ?? "http://localhost:3000"
const out = process.env.OUT ?? "../ux/evidencias/R6/R2-revisao"
fs.mkdirSync(out, { recursive: true })

const livro = ["01", "02", "03", "04", "05", "06", "07", "08", "09", "10", "11", "12", "epilogo"].map((c) => `/livro/${c}`)
const contos = ["amara", "oruku", "beku", "obaru", "kemdi", "temi", "orike", "kairo", "temiku"].map((c) => `/contos/${c}`)
const biblia = ["00", "01", "02", "03", "04", "05", "06", "07", "08"].map((n) => `/biblia/parte-${n}`)
const LEITURA = [...livro, ...contos, ...biblia, "/mundo"]
const OUTRAS = ["/", "/personagens/temiku", "/personagens/amara", "/perguntas-ao-mundo", "/perguntas-ao-mundo/exemplo-luz", "/entrar", "/manutencao", "/rota-inexistente-r2"]
const VPS = [
  [390, 844],
  [1440, 900],
]
const SO = process.env.SO ? process.env.SO.split(",") : null

const b = await chromium.launch({ channel: "chrome" })

function medirPagina() {
  const px = (v) => Math.round(parseFloat(v) * 100) / 100
  const est = (el) => {
    if (!el) return null
    const cs = getComputedStyle(el)
    return {
      tag: el.tagName,
      fam: cs.fontFamily.split(",")[0].replace(/["']/g, "").trim(),
      fs: px(cs.fontSize),
      fw: cs.fontWeight,
      lh: cs.lineHeight === "normal" ? "normal" : px(cs.lineHeight),
      ls: cs.letterSpacing,
      tt: cs.textTransform,
      mt: px(cs.marginTop),
      mb: px(cs.marginBottom),
      ti: px(cs.textIndent),
      txt: el.textContent.trim().slice(0, 40),
    }
  }
  const visivel = (el) => {
    const r = el.getBoundingClientRect()
    if (r.width === 0 || r.height === 0) return false
    const cs = getComputedStyle(el)
    return cs.visibility !== "hidden" && cs.display !== "none"
  }
  const main = document.querySelector("main") ?? document.body
  const shell = document.querySelector('[data-slot="leitura-shell"]')
  const cab = document.querySelector('[data-slot="leitura-cabecalho"]')
  const corpos = [...document.querySelectorAll('[data-slot="leitura-corpo"]')]
  const corpo = corpos[0]
  const h1s = [...document.querySelectorAll("h1")].filter(visivel)
  const h1 = h1s[0]
  const h2s = [...main.querySelectorAll("h2")].filter(visivel)
  const h3s = [...main.querySelectorAll("h3")].filter(visivel)
  const rotulo = cab?.querySelector("[data-slot=rotulo-obra]")
  const lede = cab?.querySelector("[data-slot=lede]")
  const fim = document.querySelector('[data-slot="fim-de-texto"]')
  const ps = corpo
    ? [...corpo.querySelectorAll("p")].filter((x) => {
        const t = x.textContent.trim()
        return t.length > 140 && visivel(x) && !x.closest("table,blockquote,li,aside,[data-slot=fim-de-texto],figure")
      })
    : []

  function linhas(p) {
    const andar = document.createTreeWalker(p, NodeFilter.SHOW_TEXT)
    const por = new Map()
    let n
    while ((n = andar.nextNode())) {
      const t = n.textContent
      for (let i = 0; i < t.length; i++) {
        const r = document.createRange()
        r.setStart(n, i)
        r.setEnd(n, i + 1)
        const rs = r.getClientRects()
        if (!rs.length) continue
        const topo = Math.round(rs[rs.length - 1].top / 4)
        por.set(topo, (por.get(topo) ?? 0) + 1)
      }
    }
    return [...por.entries()].sort((a, c) => a[0] - c[0]).map((e) => e[1])
  }
  const cpl = ps.slice(0, 10).map((p) => {
    const l = linhas(p).slice(0, -1) // última linha do parágrafo é curta por natureza
    return { n: l.length, min: l.length ? Math.min(...l) : null, max: l.length ? Math.max(...l) : null, txt: p.textContent.trim().slice(0, 30) }
  })

  // estilos h2 distintos (para saber se mais de um "h2" convive)
  const h2Estilos = [...new Set(h2s.map((h) => { const s = est(h); return `${s.fam}/${s.fs}/${s.fw}/${s.tt}/mt${s.mt}/mb${s.mb}` }))]
  const h3Estilos = [...new Set(h3s.map((h) => { const s = est(h); return `${s.fam}/${s.fs}/${s.fw}/${s.tt}/mt${s.mt}/mb${s.mb}` }))]
  const pEstilos = [...new Set(ps.map((h) => { const s = est(h); return `${s.fam}/${s.fs}/${s.lh}/mb${s.mb}/ti${s.ti}` }))]

  // imagens acima do h1
  const topoH1 = h1 ? h1.getBoundingClientRect().top + scrollY : 0
  const acima = [...document.querySelectorAll("main img, main picture, main canvas, main video, main svg, main [data-slot=capa-leitura], main [data-slot=ilustracao], main [style*=background-image]")]
    .filter((e) => {
      const r = e.getBoundingClientRect()
      return r.width > 48 && r.height > 48 && r.top + scrollY < topoH1
    })
    .map((e) => `${e.tagName}${e.getAttribute("data-slot") ? "[" + e.getAttribute("data-slot") + "]" : ""} ${Math.round(e.getBoundingClientRect().width)}x${Math.round(e.getBoundingClientRect().height)}`)

  // tamanhos de texto visíveis
  const tam = {}
  const andar = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT)
  let tn
  while ((tn = andar.nextNode())) {
    if (!tn.textContent.trim()) continue
    const el = tn.parentElement
    if (!el || el.closest("script,style,noscript,.sr-only,[hidden],[aria-hidden=true]")) continue
    if (!visivel(el)) continue
    const cs = getComputedStyle(el)
    if (parseFloat(cs.opacity) === 0) continue
    const k = px(cs.fontSize)
    if (!tam[k]) tam[k] = []
    if (tam[k].length < 3) tam[k].push(`${el.tagName}:${tn.textContent.trim().slice(0, 24)}`)
  }

  // ritmo vertical
  const R = (el) => (el ? el.getBoundingClientRect() : null)
  const gap = (a, c) => (a && c ? Math.round((c.top - a.bottom) * 100) / 100 : null)
  const ultimoCab = cab ? [...cab.children].filter(visivel).at(-1) : null
  const primeiroCorpo = corpo ? (() => { const w = document.createTreeWalker(corpo, NodeFilter.SHOW_ELEMENT); let e; while ((e = w.nextNode())) { if (/^(P|H2|H3)$/.test(e.tagName) && visivel(e)) return e } return null })() : null
  const ultimoCorpo = corpo ? [...corpo.querySelectorAll("p,h2,h3,li,blockquote,table")].filter(visivel).at(-1) : null
  // h2 → anterior e seguinte (distância visual real)
  const h2Gaps = h2s.slice(0, 6).map((h) => {
    const ant = h.previousElementSibling
    const seg = h.nextElementSibling
    return { antes: ant ? gap(R(ant), R(h)) : null, depois: seg ? gap(R(h), R(seg)) : null }
  })
  const pGaps = ps.slice(0, 8).map((p) => { const s = p.nextElementSibling; return s && s.tagName === "P" ? gap(R(p), R(s)) : null }).filter((x) => x !== null)

  // caixa de controles
  const caixa = document.querySelector('[data-slot="controles-leitura"]')
  const assinatura = (el, d = 0) => {
    if (!el || d > 6) return null
    const attrs = ["role", "data-slot", "data-controle", "aria-haspopup", "type"].filter((a) => el.hasAttribute(a)).map((a) => `${a}=${el.getAttribute(a)}`)
    return { t: el.tagName, a: attrs.join(" "), c: [...el.children].map((c) => assinatura(c, d + 1)) }
  }
  const controles = caixa
    ? {
        assinatura: assinatura(caixa),
        rect: (() => { const r = caixa.getBoundingClientRect(); return { x: Math.round(r.left), y: Math.round(r.top), w: Math.round(r.width), h: Math.round(r.height), bottomGap: Math.round(innerHeight - r.bottom) } })(),
        botoes: [...caixa.querySelectorAll("button,a,[role=button]")].map((x) => {
          const r = x.getBoundingClientRect()
          return { nome: x.getAttribute("aria-label") || x.textContent.trim(), texto: x.textContent.trim(), w: Math.round(r.width), h: Math.round(r.height), disabled: x.getAttribute("aria-disabled"), exp: x.getAttribute("aria-expanded"), hp: x.getAttribute("aria-haspopup") }
        }),
        visivel: visivel(caixa),
        oculto: caixa.hasAttribute("data-oculto"),
        centroCaixa: Math.round(caixa.getBoundingClientRect().left + caixa.getBoundingClientRect().width / 2),
        centroCorpo: corpo ? Math.round(corpo.getBoundingClientRect().left + corpo.getBoundingClientRect().width / 2) : null,
      }
    : null
  const outrosControles = [...document.querySelectorAll('[data-slot="abrir-sumario"],[data-slot="painel-leitura"],[data-slot="reticencias"]')].filter(visivel).map((e) => e.getAttribute("data-slot"))

  return {
    url: location.pathname,
    titulo: document.title,
    temShell: Boolean(shell),
    nCorpos: corpos.length,
    cabFilhos: cab ? [...cab.children].map((c) => c.tagName + (c.getAttribute("data-slot") ? `[${c.getAttribute("data-slot")}]` : "")) : null,
    nH1: h1s.length,
    h1: est(h1),
    rotulo: est(rotulo),
    lede: est(lede),
    h2: est(h2s[0]),
    h2Estilos,
    h3: est(h3s[0]),
    h3Estilos,
    p: est(ps[0]),
    pEstilos,
    nPs: ps.length,
    coluna: corpo ? { w: Math.round(corpo.getBoundingClientRect().width), x: Math.round(corpo.getBoundingClientRect().left), maxW: getComputedStyle(corpo).maxWidth } : null,
    cabW: cab ? Math.round(cab.getBoundingClientRect().width) : null,
    cabX: cab ? Math.round(cab.getBoundingClientRect().left) : null,
    cpl,
    acima,
    tam,
    ritmo: {
      rotulo_h1: gap(R(rotulo), R(h1)),
      h1_lede: lede ? gap(R(h1), R(lede)) : null,
      cab_corpo: gap(R(ultimoCab), R(primeiroCorpo)),
      primeiroCorpo: primeiroCorpo ? primeiroCorpo.tagName + ":" + primeiroCorpo.textContent.trim().slice(0, 20) : null,
      h2Gaps,
      pGaps: [...new Set(pGaps)],
      corpo_fim: fim && ultimoCorpo ? gap(R(ultimoCorpo), R(fim)) : null,
      h1Top: h1 ? Math.round(R(h1).top + scrollY) : null,
    },
    fim: fim ? { filhos: [...fim.querySelectorAll("*")].filter((e) => e.getAttribute("data-slot")).map((e) => e.getAttribute("data-slot")), frase: est(fim.querySelector("[data-slot=fim-frase]")) } : null,
    controles,
    outrosControles,
  }
}

const res = { data: new Date().toISOString(), base, paginas: {} }
const rotas = SO ?? [...LEITURA, ...OUTRAS]
for (const [w, h] of VPS) {
  const ctx = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1 })
  const p = await ctx.newPage()
  const erros = []
  p.on("console", (m) => { if (m.type() === "error") erros.push(`${p.url()} ${m.text().slice(0, 160)}`) })
  for (const r of rotas) {
    erros.length = 0
    let status = null
    try {
      const resp = await p.goto(base + r, { waitUntil: "networkidle", timeout: 120000 })
      status = resp?.status()
    } catch (e) {
      status = "timeout"
    }
    await p.waitForTimeout(600)
    await p.evaluate(() => window.scrollTo(0, 0))
    await p.waitForTimeout(300)
    const nome = r === "/" ? "home" : r.replace(/^\//, "").replace(/\//g, "_")
    if (LEITURA.includes(r) && /\/(01|amara|parte-01|parte-06|epilogo)$|mundo$/.test(r)) await p.screenshot({ path: path.join(out, `${nome}-${w}.png`) })
    let m
    try {
      m = await p.evaluate(medirPagina)
    } catch (e) {
      m = { erro: String(e) }
    }
    m.status = status
    m.consoleErros = [...erros]
    res.paginas[`${r}@${w}`] = m
    process.stdout.write(`${w} ${r} ${status}\n`)
  }
  await ctx.close()
}
fs.writeFileSync(path.join(out, "medidas.json"), JSON.stringify(res, null, 1))
await b.close()
