// R6 TIP-01..06 / BP-03: mede a página de leitura padronizada (livro, contos, bíblia, mundo) a 390 e 1440.
// Uso (Git Bash): MSYS_NO_PATHCONV=1 BASE=http://localhost:3000 OUT=../ux/evidencias/R6/TIP-05 node scripts/r6/medir-tipografia-leitura.mjs
// Saída: OUT/medidas.json, OUT/resumo.md e prints do primeiro viewport (OUT/<tipo>-<largura>.png).
import { chromium } from "playwright"
import fs from "node:fs"
import path from "node:path"

const base = process.env.BASE ?? "http://localhost:3000"
const out = process.env.OUT ?? "../ux/evidencias/R6/TIP-05"
fs.mkdirSync(out, { recursive: true })

const PAGINAS = {
  livro: "/livro/01",
  conto: "/contos/amara",
  biblia: "/biblia/parte-01",
  mundo: "/mundo",
}
const EXTRAS = { "biblia-regras": "/biblia/parte-06", "livro-02": "/livro/02", "conto-oruku": "/contos/oruku", "biblia-03": "/biblia/parte-03" }
const VIEWPORTS = [
  [390, 844],
  [1024, 768],
  [1440, 900],
]

const b = await chromium.launch({ channel: "chrome" })
const resultado = {}

async function medir(p) {
  return p.evaluate(() => {
    const px = (v) => Math.round(parseFloat(v) * 100) / 100
    const estilo = (el) => {
      if (!el) return null
      const cs = getComputedStyle(el)
      return {
        familia: cs.fontFamily.split(",")[0].replace(/["']/g, "").trim(),
        tamanho: px(cs.fontSize),
        peso: cs.fontWeight,
        entrelinha: cs.lineHeight === "normal" ? "normal" : px(cs.lineHeight),
        entreletra: cs.letterSpacing,
        caixa: cs.textTransform,
        wrap: cs.textWrap || cs.textWrapStyle || "",
        hifen: cs.hyphens,
      }
    }
    const shell = document.querySelector('[data-slot="leitura-shell"]')
    const cab = document.querySelector('[data-slot="leitura-cabecalho"]')
    const corpo = document.querySelector('[data-slot="leitura-corpo"]')
    const h1 = cab?.querySelector("h1")
    const rotulo = cab?.querySelector("[data-slot=rotulo-obra]") ?? cab?.querySelector("p")
    const lede = cab?.querySelector("[data-slot=lede]")
    const h2 = corpo?.querySelector("h2")
    const h3 = corpo?.querySelector("h3")
    const ps = [...(corpo?.querySelectorAll("p") ?? [])].filter((x) => {
      const t = x.textContent.trim()
      return t.length > 120 && !x.closest("table,blockquote,li,[data-slot=fim-de-texto]") && !/^→/.test(t)
    })
    const pRemissao = [...(corpo?.querySelectorAll("p") ?? [])].find((x) => /^→/.test(x.textContent.trim()))
    const fim = document.querySelector('[data-slot="fim-de-texto"]')
    const frase = fim?.querySelector("[data-slot=fim-frase]") ?? fim?.querySelector("p")
    const rotulosCaixaAlta = [...document.querySelectorAll("main *")]
      .filter((e) => e.children.length === 0 && e.textContent.trim() && getComputedStyle(e).textTransform === "uppercase")
      .filter((e) => {
        const r = e.getBoundingClientRect()
        return r.width > 0 && r.height > 0
      })
      .map((e) => {
        const cs = getComputedStyle(e)
        return `${cs.fontSize}/${cs.fontWeight}/${cs.letterSpacing}`
      })

    // caracteres por linha: palavra a palavra, agrupando pelo topo do retângulo
    function linhas(p) {
      const andar = document.createTreeWalker(p, NodeFilter.SHOW_TEXT)
      const porLinha = new Map()
      let n
      while ((n = andar.nextNode())) {
        const t = n.textContent
        const re = /\S+\s*/g
        let m
        while ((m = re.exec(t))) {
          const r = document.createRange()
          r.setStart(n, m.index)
          r.setEnd(n, m.index + m[0].length)
          const rs = r.getClientRects()
          if (!rs.length) continue
          const topo = Math.round(rs[0].top)
          porLinha.set(topo, (porLinha.get(topo) ?? 0) + m[0].length)
        }
      }
      const contagens = [...porLinha.entries()].sort((a, b) => a[0] - b[0]).map((e) => e[1])
      // última linha do parágrafo é curta por natureza: fora da medida
      return contagens.slice(0, -1)
    }
    const amostra = ps.slice(0, 10)
    const cpl = amostra.map((p) => {
      const l = linhas(p)
      const media = l.length ? Math.round(l.reduce((a, b) => a + b, 0) / l.length) : null
      return { id: p.id, linhas: l.length + 1, media, min: l.length ? Math.min(...l) : null, max: l.length ? Math.max(...l) : null }
    })

    // imagem/capa/ilustração acima do h1
    const topoH1 = h1 ? h1.getBoundingClientRect().top + scrollY : 0
    const acima = [...document.querySelectorAll("main img, main svg, main canvas, main picture, main [data-slot=capa-leitura], main [data-slot=ilustracao]")]
      .filter((e) => {
        const r = e.getBoundingClientRect()
        return r.width > 40 && r.height > 40 && r.top + scrollY < topoH1
      })
      .map((e) => e.tagName + (e.getAttribute("data-slot") ? `[${e.getAttribute("data-slot")}]` : ""))

    const caixa = (el) => (el ? el.getBoundingClientRect() : null)
    const gap = (a, b2) => (a && b2 ? Math.round(b2.top - a.bottom) : null)
    const rR = caixa(rotulo)
    const rH1 = caixa(h1)
    const rLede = caixa(lede)
    const ultimoCab = lede ?? h1
    const primeiroCorpo = corpo?.querySelector(".mdx-article > :not(hr):not([hidden]), :scope > :not(script)")
    const csH2 = h2 ? getComputedStyle(h2) : null
    const csP = ps[0] ? getComputedStyle(ps[0]) : null
    const csCorpo = corpo ? getComputedStyle(corpo) : null

    // tamanhos distintos de texto visível na página (TIP-01)
    const tamanhos = new Map()
    const andar = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT)
    let tn
    while ((tn = andar.nextNode())) {
      if (!tn.textContent.trim()) continue
      const el = tn.parentElement
      if (!el || el.closest("[aria-hidden=true],script,style,noscript,.sr-only,[hidden]")) continue
      const cs = getComputedStyle(el)
      if (cs.visibility === "hidden" || cs.display === "none") continue
      const r = el.getBoundingClientRect()
      if (r.width === 0 || r.height === 0) continue
      const k = px(cs.fontSize)
      tamanhos.set(k, (tamanhos.get(k) ?? 0) + 1)
    }

    return {
      temShell: Boolean(shell),
      h1: estilo(h1),
      rotulo: { ...estilo(rotulo), texto: rotulo?.textContent.trim() },
      lede: lede ? { ...estilo(lede), texto: lede.textContent.trim().slice(0, 60) } : null,
      cabecalhoFilhos: cab ? [...cab.children].map((c) => c.tagName + (c.getAttribute("data-slot") ? `[${c.getAttribute("data-slot")}]` : "")) : [],
      h2: h2 ? { ...estilo(h2), texto: h2.textContent.trim().slice(0, 50), antes: px(csH2.marginTop), depois: px(csH2.marginBottom) } : null,
      h3: h3 ? { ...estilo(h3), texto: h3.textContent.trim().slice(0, 50) } : null,
      p: ps[0] ? { ...estilo(ps[0]), depois: px(csP.marginBottom), lhRazao: Math.round((parseFloat(csP.marginBottom) / parseFloat(csP.lineHeight)) * 100) / 100 } : null,
      remissao: pRemissao ? estilo(pRemissao) : null,
      coluna: corpo ? { largura: Math.round(corpo.getBoundingClientRect().width), maxWidth: csCorpo.maxWidth, lang: corpo.closest("[lang]")?.getAttribute("lang") } : null,
      fimFrase: frase ? { ...estilo(frase), texto: frase.textContent.trim().slice(0, 50) } : null,
      fimAntes: fim ? Math.round(fim.getBoundingClientRect().top - (corpo?.getBoundingClientRect().bottom ?? 0)) : null,
      ritmo: {
        rotuloH1: gap(rR, rH1),
        h1Lede: gap(rH1, rLede),
        cabecalhoCorpo: gap(caixa(ultimoCab), caixa(primeiroCorpo)),
        topoRotulo: rR ? Math.round(rR.top + scrollY - (document.querySelector("main")?.getBoundingClientRect().top ?? 0) - scrollY) : null,
      },
      cpl,
      acimaDoTitulo: acima,
      rotulosCaixaAlta: [...new Set(rotulosCaixaAlta)],
      tamanhos: [...tamanhos.entries()].sort((a, b) => a[0] - b[0]),
    }
  })
}

async function cls(ctx, url) {
  const p = await ctx.newPage()
  await p.addInitScript(() => {
    window.__cls = 0
    new PerformanceObserver((l) => {
      for (const e of l.getEntries()) if (!e.hadRecentInput) window.__cls += e.value
    }).observe({ type: "layout-shift", buffered: true })
  })
  await p.goto(base + url, { waitUntil: "networkidle", timeout: 60000 })
  await p.waitForTimeout(1500)
  const v = await p.evaluate(() => window.__cls)
  await p.close()
  return Math.round(v * 10000) / 10000
}

for (const [w, h] of VIEWPORTS) {
  const ctx = await b.newContext({ viewport: { width: w, height: h } })
  for (const [tipo, url] of Object.entries({ ...PAGINAS, ...EXTRAS })) {
    const p = await ctx.newPage()
    const erros = []
    p.on("console", (m) => m.type() === "error" && erros.push(m.text().slice(0, 200)))
    const r = await p.goto(base + url, { waitUntil: "networkidle", timeout: 60000 })
    await p.waitForTimeout(600)
    if (tipo in PAGINAS) await p.screenshot({ path: path.join(out, `${tipo}-${w}.png`) })
    const m = await medir(p)
    m.status = r?.status()
    m.erros = erros
    m.cls = await cls(ctx, url)
    resultado[`${tipo}@${w}`] = m
    await p.close()
  }
  await ctx.close()
}
await b.close()

// comparação entre os 4 tipos
const chaves = ["h1", "rotulo", "p", "h2"]
const linhas = []
const falhas = []
for (const [w] of VIEWPORTS) {
  linhas.push(`\n## ${w}px\n`)
  linhas.push("| medida | " + Object.keys(PAGINAS).join(" | ") + " |")
  linhas.push("|---|" + Object.keys(PAGINAS).map(() => "---").join("|") + "|")
  const linha = (nome, f) => {
    const vals = Object.keys(PAGINAS).map((t) => {
      try {
        const v = f(resultado[`${t}@${w}`])
        return v === undefined || v === null ? "—" : String(v)
      } catch {
        return "—"
      }
    })
    linhas.push(`| ${nome} | ${vals.join(" | ")} |`)
    return vals
  }
  for (const k of chaves) {
    const vals = linha(k, (m) => (m[k] ? `${m[k].familia} ${m[k].peso} ${m[k].tamanho}/${m[k].entrelinha} ${m[k].entreletra} ${m[k].caixa}` : null))
    const presentes = vals.filter((v) => v !== "—")
    if (new Set(presentes).size > 1) falhas.push(`${w}px ${k} difere: ${presentes.join(" ≠ ")}`)
  }
  const col = linha("coluna (largura/max)", (m) => `${m.coluna.largura}/${m.coluna.maxWidth}`)
  if (new Set(col.map((v) => v.split("/")[1])).size > 1) falhas.push(`${w}px coluna difere`)
  const lede = linha("lede", (m) => (m.lede ? `${m.lede.tamanho}/${m.lede.entrelinha}` : null))
  const ledes = lede.filter((v) => v !== "—")
  if (new Set(ledes).size > 1) falhas.push(`${w}px lede difere`)
  linha("h2 antes/depois", (m) => (m.h2 ? `${m.h2.antes}/${m.h2.depois}` : null))
  linha("h3", (m) => (m.h3 ? `${m.h3.familia} ${m.h3.peso} ${m.h3.tamanho}` : null))
  linha("p depois (lh)", (m) => (m.p ? `${m.p.depois}px (${m.p.lhRazao}lh)` : null))
  linha("remissão", (m) => (m.remissao ? m.remissao.tamanho : null))
  const rit = linha("ritmo rótulo→h1 / h1→lede / cab→corpo", (m) => `${m.ritmo.rotuloH1} / ${m.ritmo.h1Lede ?? "—"} / ${m.ritmo.cabecalhoCorpo}`)
  if (new Set(rit.map((v) => v.split(" / ")[0] + v.split(" / ")[2])).size > 1) falhas.push(`${w}px ritmo do cabeçalho difere`)
  linha("fim: frase", (m) => (m.fimFrase ? `${m.fimFrase.tamanho}/${m.fimFrase.entrelinha}` : null))
  linha("antes do fim", (m) => m.fimAntes)
  linha("cpl média (min–max)", (m) => {
    const vs = m.cpl.filter((c) => c.media)
    if (!vs.length) return null
    return `${Math.round(vs.reduce((a, c) => a + c.media, 0) / vs.length)} (${Math.min(...vs.map((c) => c.min))}–${Math.max(...vs.map((c) => c.max))}) n=${vs.length}`
  })
  linha("imagem acima do h1", (m) => (m.acimaDoTitulo.length ? m.acimaDoTitulo.join(",") : "0"))
  linha("cabeçalho", (m) => m.cabecalhoFilhos.join(" › "))
  linha("rótulos caixa alta", (m) => m.rotulosCaixaAlta.join(" ; "))
  linha("tamanhos distintos", (m) => `${m.tamanhos.length}: ${m.tamanhos.map((t) => t[0]).join(",")}`)
  linha("CLS", (m) => m.cls)
  linha("status / erros console", (m) => `${m.status} / ${m.erros.length}`)
}
for (const [k, m] of Object.entries(resultado)) {
  if (m.acimaDoTitulo.length) falhas.push(`${k}: imagem acima do título (${m.acimaDoTitulo.join(",")})`)
  if (m.cls > 0.02) falhas.push(`${k}: CLS ${m.cls}`)
  const w = Number(k.split("@")[1])
  const [lo, hi] = w < 1024 ? [45, 75] : [60, 75]
  for (const c of m.cpl) if (c.media && (c.media < lo || c.media > hi)) falhas.push(`${k}: ${c.id} média ${c.media} car./linha fora de ${lo}–${hi}`)
  if (m.erros.length) falhas.push(`${k}: ${m.erros.length} erro(s) no console`)
}
const extras = Object.keys(EXTRAS)
  .flatMap((t) => VIEWPORTS.map(([w]) => [t, w]))
  .map(([t, w]) => {
    const m = resultado[`${t}@${w}`]
    return `- ${t}@${w}: h2 "${m.h2?.texto}" ${m.h2?.tamanho}px; h3 ${m.h3 ? `"${m.h3.texto}" ${m.h3.tamanho}px ${m.h3.peso}` : "—"}; p ${m.p?.tamanho}/${m.p?.entrelinha}; CLS ${m.cls}`
  })

const md = `# TIP-05 · medidas da página de leitura (R6, ${new Date().toISOString().slice(0, 16)})\n\nScript: \`scripts/r6/medir-tipografia-leitura.mjs\` · base ${base}\n${linhas.join("\n")}\n\n## Páginas extras\n${extras.join("\n")}\n\n## Falhas\n${falhas.length ? falhas.map((f) => `- ${f}`).join("\n") : "- nenhuma"}\n`
fs.writeFileSync(path.join(out, "medidas.json"), JSON.stringify(resultado, null, 2))
fs.writeFileSync(path.join(out, "resumo.md"), md)
console.log(md)
