// R6 · E1 rodada 2: cópia do revisor HIE (scripts/r6/revisor-hie.mjs) gravando em ux/evidencias/R6/E1-r2/HIE (não sobrescreve a evidência do revisor).
// Uso: MSYS_NO_PATHCONV=1 BASE=http://localhost:3000 node scripts/r6/revisor-hie.mjs [rotas,separadas,por,vírgula]
// Saída: koru-site/ux/evidencias/R6/HIE-01/shots/<tela>-<largura>.png e HIE-01/medidas-hie.json
//
// O que mede, por tela e largura (390×844, 1440×900), só no 1º viewport:
//  - textos visíveis (elemento com nó de texto próprio): tamanho, peso, família, cor, caixa, posição
//  - níveis de ênfase = estilos tipográficos distintos (tamanho arredondado + peso≥600 + caixa alta), fora de <header>/<nav> do site
//  - ponto focal = texto de maior tamanho (desempate: mais acima); posição do h1; textos de <main> ACIMA do h1
//  - ordem visual × DOM: inversões em <main> (elemento seguinte no DOM começa >8px acima do anterior, sem estar na mesma linha)
//  - tabindex > 0 (quebra a ordem de foco)
//  - agrupamento (HIE-02): para cada contêiner em <main> com ≥2 filhos empilhados em que ≥2 filhos também têm ≥2 filhos
//    empilhados, razão = menor vão ENTRE grupos / maior vão DENTRO dos grupos (precisa ≥ 2); grupos sem rótulo
//  - listas com > 7 itens (ul/ol/[role=list]/[role=menu]/nav) e rótulos genéricos ("Mais", "Opções", "…", "Ver mais")
import { chromium } from "playwright"
import fs from "node:fs"
import path from "node:path"

const BASE = process.env.BASE ?? "http://localhost:3000"
const RAIZ = path.resolve(process.cwd(), "../ux/evidencias/R6")
const DIR = path.join(RAIZ, "E1-r2", "HIE")
const SHOTS = path.join(DIR, "shots")
fs.mkdirSync(SHOTS, { recursive: true })

const PADRAO = [
  "/", "/mundo", "/biblia/parte-00", "/biblia/parte-01", "/biblia/parte-06", "/biblia/glossario-de-koru", "/biblia/manifesto",
  "/contos/amara", "/contos/oruku", "/contos/temiku", "/livro/01", "/livro/12", "/livro/epilogo",
  "/personagens/amara", "/personagens/temiku", "/perguntas-ao-mundo", "/entrar", "/rota-que-nao-existe", "/manutencao",
  "/admin", "/admin/texto/novo", "/admin/texto/contos/amara", "/admin/texto/contos/amara?parte=audio",
  "/admin/texto/contos/amara?parte=divulgar", "/admin/arquivo", "/admin/arquivo/banners", "/admin/arquivo/cadastros",
  "/admin/arquivo/configuracoes", "/admin/arquivo/imagens", "/admin/arquivo/imagens/personagem", "/admin/arquivo/conversas",
  "/admin/arquivo/ao-vivo", "/admin/leitoras", "/admin/leitoras/contos/amara", "/admin/banners", "/admin/conexoes",
]
const ROTAS = process.argv[2] ? process.argv[2].split(",") : PADRAO
const nome = (r) => (r === "/" ? "home" : r.replace(/^\//, "").replace(/[/?=&]+/g, "_"))

function medir() {
  const VW = innerWidth, VH = innerHeight
  const vis = (el) => {
    if (!el.checkVisibility?.({ opacityProperty: true, visibilityProperty: true })) return false
    if (el.closest("[inert],[aria-hidden=true]")) return false
    const r = el.getBoundingClientRect()
    if (r.width < 2 || r.height < 2) return false
    const cs = getComputedStyle(el)
    if (cs.position === "absolute" && r.width <= 1) return false
    if (cs.clip === "rect(0px, 0px, 0px, 0px)" || cs.clipPath === "inset(50%)") return false
    return true
  }
  const noVp = (r) => r.bottom > 0 && r.top < VH && r.right > 0 && r.left < VW
  const temTextoProprio = (el) => [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim().length > 0)
  const main = document.querySelector("main") || document.body
  const textos = []
  for (const el of document.body.querySelectorAll("*")) {
    if (["SCRIPT", "STYLE", "NOSCRIPT", "TEMPLATE"].includes(el.tagName)) continue
    if (!temTextoProprio(el) || !vis(el)) continue
    const r = el.getBoundingClientRect()
    if (!noVp(r)) continue
    const cs = getComputedStyle(el)
    textos.push({
      tag: el.tagName.toLowerCase(),
      txt: el.textContent.trim().replace(/\s+/g, " ").slice(0, 70),
      fs: Math.round(parseFloat(cs.fontSize) * 10) / 10,
      fw: Number(cs.fontWeight),
      ff: cs.fontFamily.split(",")[0].replace(/["']/g, "").slice(0, 24),
      caps: cs.textTransform === "uppercase",
      cor: cs.color,
      top: Math.round(r.top), left: Math.round(r.left), w: Math.round(r.width), h: Math.round(r.height),
      emMain: main.contains(el) && !el.closest("header,nav,[role=banner],[role=navigation]"),
      noCromo: !!el.closest("header,nav,[role=banner],[role=navigation],footer"),
      fixo: (() => { let e = el; while (e && e !== document.body) { const p = getComputedStyle(e).position; if (p === "fixed" || p === "sticky") return true; e = e.parentElement } return false })(),
    })
  }
  const conteudo = textos.filter((t) => t.emMain)
  const estilo = (t) => `${Math.round(t.fs)}px${t.fw >= 600 ? "/b" : ""}${t.caps ? "/CAPS" : ""}`
  const niveis = [...new Set(conteudo.map(estilo))].sort((a, b) => parseFloat(b) - parseFloat(a))
  const tamanhos = [...new Set(conteudo.map((t) => Math.round(t.fs)))].sort((a, b) => b - a)
  const focal = [...textos].sort((a, b) => b.fs - a.fs || a.top - b.top)[0] || null
  const h1s = [...document.querySelectorAll("h1")].map((h) => {
    const r = h.getBoundingClientRect(); const cs = getComputedStyle(h)
    return { txt: h.textContent.trim().slice(0, 60), fs: parseFloat(cs.fontSize), top: Math.round(r.top), visivel: vis(h) && noVp(r) && r.width > 2 }
  })
  const h1 = h1s.find((h) => h.visivel) || null
  const acimaDoH1 = h1 ? conteudo.filter((t) => t.top + t.h <= h1.top + 2 && !t.fixo).map((t) => `${t.txt} (${t.fs}px${t.caps ? " CAPS" : ""})`) : []
  // ordem visual × DOM em <main>
  const seq = conteudo.filter((t) => !t.fixo)
  const inversoes = []
  for (let i = 1; i < seq.length; i++) {
    const a = seq[i - 1], b = seq[i]
    const mesmaLinha = Math.abs(a.top - b.top) < Math.max(a.h, b.h)
    if (!mesmaLinha && b.top + b.h <= a.top + 2 && b.left < a.left + a.w + 400) inversoes.push(`"${a.txt.slice(0, 30)}"(y${a.top}) → "${b.txt.slice(0, 30)}"(y${b.top})`)
  }
  const tabPos = [...document.querySelectorAll("[tabindex]")].filter((e) => Number(e.getAttribute("tabindex")) > 0).length
  // agrupamento
  const blocos = (el) => [...el.children].filter((c) => vis(c) && getComputedStyle(c).position !== "absolute" && getComputedStyle(c).position !== "fixed")
  const empilhados = (cs) => {
    if (cs.length < 2) return false
    for (let i = 1; i < cs.length; i++) { const a = cs[i - 1].getBoundingClientRect(), b = cs[i].getBoundingClientRect(); if (b.top < a.bottom - 1) return false }
    return true
  }
  const vaos = (cs) => { const g = []; for (let i = 1; i < cs.length; i++) g.push(cs[i].getBoundingClientRect().top - cs[i - 1].getBoundingClientRect().bottom); return g }
  const rotulado = (g) => {
    const p = g.querySelector("h1,h2,h3,h4,h5,h6,legend,caption,[role=heading],summary,dt") || (g.matches("h1,h2,h3,h4,h5,h6") ? g : null)
    if (g.getAttribute("aria-label") || g.getAttribute("aria-labelledby")) return true
    if (p) return true
    const prim = [...g.querySelectorAll("*")].find((e) => temTextoProprio(e) && vis(e))
    return !!prim && getComputedStyle(prim).textTransform === "uppercase"
  }
  const desc = (el) => `${el.tagName.toLowerCase()}${el.id ? "#" + el.id : ""}${typeof el.className === "string" && el.className ? "." + el.className.split(/\s+/).slice(0, 3).join(".") : ""}`.slice(0, 90)
  const grupos = []
  for (const el of main.querySelectorAll("*")) {
    if (!vis(el) || !noVp(el.getBoundingClientRect())) continue
    if (el.closest("header,nav,p,li,a,button,h1,h2,h3,h4,h5,h6,svg,table,[contenteditable]")) continue
    const filhos = blocos(el)
    if (!empilhados(filhos)) continue
    const sub = filhos.filter((f) => !f.matches("p,h1,h2,h3,h4,h5,h6,hr,img,svg,a,button,span") && empilhados(blocos(f)))
    if (sub.length < 2 || sub.length !== filhos.length) continue
    const entre = vaos(filhos)
    const dentro = sub.flatMap((f) => vaos(blocos(f)))
    const minEntre = Math.min(...entre), maxDentro = Math.max(...dentro)
    if (maxDentro <= 0 && minEntre <= 0) continue
    const razao = maxDentro <= 0 ? Infinity : Math.round((minEntre / maxDentro) * 100) / 100
    grupos.push({ cont: desc(el), top: Math.round(el.getBoundingClientRect().top), nGrupos: sub.length, minEntre: Math.round(minEntre), maxDentro: Math.round(maxDentro), razao, semRotulo: sub.filter((g) => !rotulado(g)).length })
  }
  const listas = [...document.querySelectorAll("ul,ol,[role=list],[role=menu],[role=listbox],[role=tablist]")]
    .filter((l) => vis(l))
    .map((l) => ({ l: desc(l), n: [...l.children].filter((c) => vis(c)).length, rotulo: l.getAttribute("aria-label") || l.closest("nav")?.getAttribute("aria-label") || "" }))
    .filter((x) => x.n > 7)
  const GEN = /^(mais|opções|opcoes|ver mais|saiba mais|clique aqui|outros|…|\.\.\.|mais opções|mais ações|ações|abrir|ok|ir)$/i
  const genericos = [...document.querySelectorAll("button,a,h1,h2,h3,h4,summary,[role=tab]")].filter((e) => vis(e) && noVp(e.getBoundingClientRect()))
    .map((e) => ({ txt: (e.textContent || "").trim().replace(/\s+/g, " "), al: e.getAttribute("aria-label") || "" }))
    .filter((x) => GEN.test(x.txt) || (!x.txt && GEN.test(x.al)))
  return { VW, VH, h1, h1s, focal, niveis, tamanhos, nTextosMain: conteudo.length, acimaDoH1, inversoes: inversoes.slice(0, 12), nInversoes: inversoes.length, tabPos, grupos, listas, genericos,
    titulo: document.title, alturaPagina: document.documentElement.scrollHeight,
    textos: textos.map((t) => `${t.top}\t${t.fs}${t.fw >= 600 ? "b" : ""}${t.caps ? "C" : ""}\t${t.emMain ? "M" : t.noCromo ? "c" : "-"}${t.fixo ? "F" : ""}\t${t.txt}`) }
}

const b = await chromium.launch({ channel: "chrome" })
const saida = { data: new Date().toISOString(), rodada: "R6-2 (E1)", base: BASE, telas: {} }
for (const [w, h] of [[390, 844], [1440, 900]]) {
  const ctx = await b.newContext({ viewport: { width: w, height: h } })
  const p = await ctx.newPage()
  const erros = []
  p.on("console", (m) => m.type() === "error" && erros.push(m.text().slice(0, 160)))
  for (const r of ROTAS) {
    let status = null
    try {
      const resp = await p.goto(BASE + r, { waitUntil: "networkidle", timeout: 90000 })
      status = resp?.status()
    } catch (e) { status = "timeout" }
    await p.waitForTimeout(900)
    const n = nome(r) + "-" + w
    await p.screenshot({ path: path.join(SHOTS, n + ".png") })
    let m
    try { m = await p.evaluate(medir) } catch (e) { m = { erro: String(e).slice(0, 200) } }
    saida.telas[n] = { rota: r, largura: w, status, consoleErros: erros.splice(0), ...m }
    console.log(n, status, "niveis", m.niveis?.length, m.niveis?.join(" "), "| h1", m.h1?.fs, m.h1?.top, "| acimaH1", m.acimaDoH1?.length, "| inv", m.nInversoes, "| grupos<2", m.grupos?.filter((g) => g.razao < 2).length, "| listas>7", m.listas?.length)
  }
  await ctx.close()
}
await b.close()
const arq = path.join(DIR, process.env.SAIDA ?? "medidas-hie.json")
fs.writeFileSync(arq, JSON.stringify(saida, null, 1))
console.log("ok", arq)
