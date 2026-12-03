// R6 revisor R4: medidas em página (contraste calculado, alvos, transbordo, corte, sobreposição).
// Exporta funções usadas por r4-auditoria.mjs e r4-larguras.mjs. Roda no navegador via page.evaluate.

export const ROTAS_LEITOR = [
  "/",
  ...Array.from({ length: 12 }, (_, i) => `/livro/${String(i + 1).padStart(2, "0")}`),
  "/livro/epilogo",
  ...["temiku", "amara", "oruku", "beku", "obaru", "kemdi", "temi", "orike", "kairo"].map((c) => `/contos/${c}`),
  ...Array.from({ length: 9 }, (_, i) => `/biblia/parte-0${i}`),
  "/biblia/manifesto", "/biblia/glossario-de-koru", "/biblia/glossario-de-lugares",
  "/mundo",
  ...["temiku", "amara", "oruku", "beku", "obaru", "kemdi", "temi", "orike", "kairo"].map((c) => `/personagens/${c}`),
  "/perguntas-ao-mundo", "/entrar", "/manutencao", "/rota-que-nao-existe",
]
export const ROTAS_ADMIN = [
  "/admin", "/admin/leitoras", "/admin/leitoras/contos/amara", "/admin/leitoras/livro/01", "/admin/conexoes",
  "/admin/banners", "/admin/arquivo", "/admin/arquivo/banners", "/admin/arquivo/cadastros",
  "/admin/arquivo/configuracoes", "/admin/arquivo/conversas", "/admin/arquivo/home", "/admin/arquivo/ao-vivo",
  "/admin/texto/novo", "/admin/texto/livro/01", "/admin/texto/contos/amara", "/admin/texto/biblia/parte-00",
]

/* Executado no navegador. */
export function medirNaPagina() {
  const W = innerWidth
  const vis = (e) => {
    const cs = getComputedStyle(e)
    if (cs.visibility === "hidden" || cs.display === "none") return false
    const r = e.getBoundingClientRect()
    if (r.width <= 1 || r.height <= 1) return false
    if (e.checkVisibility && !e.checkVisibility({ contentVisibilityAuto: true, opacityProperty: true, visibilityProperty: true })) return false
    const d = e.closest("details:not([open])"); if (d && !e.closest("summary")) return false
    if (e.closest(".sr-only")) return false
    let n = e
    while (n && n.nodeType === 1) { const c = getComputedStyle(n); if (Number(c.opacity) === 0) return false; if (n.getAttribute("aria-hidden") === "true" && n.closest("[inert]")) return false; n = n.parentElement }
    return true
  }
  const desc = (e) => {
    const id = e.id ? "#" + e.id : ""
    const cls = typeof e.className === "string" && e.className ? "." + e.className.split(/\s+/).filter(Boolean).slice(0, 2).join(".") : ""
    const t = (e.getAttribute("aria-label") || e.textContent || "").trim().replace(/\s+/g, " ").slice(0, 40)
    return `${e.tagName.toLowerCase()}${id}${cls} "${t}"`
  }
  const dentroDevtools = (e) => !!e.closest("nextjs-portal, [data-nextjs-toast], #__next-build-watcher")
  // ---- cores
  const parse = (s) => {
    const m = s.match(/rgba?\(([^)]+)\)/)
    if (!m) {
      // oklch/oklab/lab/color(): converte via canvas
      const c = document.createElement("canvas").getContext("2d")
      c.fillStyle = "#000"; c.fillStyle = s
      const v = c.fillStyle
      if (v.startsWith("#")) return [parseInt(v.slice(1, 3), 16), parseInt(v.slice(3, 5), 16), parseInt(v.slice(5, 7), 16), 1]
      const mm = v.match(/rgba?\(([^)]+)\)/); if (!mm) return [0, 0, 0, 1]
      const p = mm[1].split(/[ ,/]+/).filter(Boolean).map(Number); return [p[0], p[1], p[2], p[3] ?? 1]
    }
    const p = m[1].split(/[ ,/]+/).filter(Boolean).map(Number)
    return [p[0], p[1], p[2], p[3] ?? 1]
  }
  const mix = (top, bot) => { const a = top[3]; return [top[0] * a + bot[0] * (1 - a), top[1] * a + bot[1] * (1 - a), top[2] * a + bot[2] * (1 - a), 1] }
  const lum = (c) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4 }; return 0.2126 * f(c[0]) + 0.7152 * f(c[1]) + 0.0722 * f(c[2]) }
  const ratio = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05) }
  const fundo = (e) => {
    const pilha = []
    let n = e, img = false
    while (n && n.nodeType === 1) {
      const c = getComputedStyle(n)
      if (c.backgroundImage && c.backgroundImage !== "none") img = true
      const bg = parse(c.backgroundColor)
      if (bg[3] > 0) pilha.push(bg)
      if (bg[3] >= 1) break
      n = n.parentElement
    }
    let cor = [255, 255, 255, 1]
    for (let i = pilha.length - 1; i >= 0; i--) cor = mix(pilha[i], cor)
    return { cor, img }
  }
  const opac = (e) => { let o = 1, n = e; while (n && n.nodeType === 1) { o *= Number(getComputedStyle(n).opacity); n = n.parentElement } return o }
  const contraste = []
  const textos = [...document.querySelectorAll("body *")].filter((e) => !dentroDevtools(e) && !["SCRIPT", "STYLE", "NOSCRIPT", "svg", "path", "TITLE"].includes(e.tagName) && [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim().length > 0))
  for (const e of textos) {
    if (!vis(e)) continue
    if (e.closest(".sr-only, [class*=sr-only]")) continue
    const r = e.getBoundingClientRect(); if (r.width <= 2 && r.height <= 2) continue
    const cs = getComputedStyle(e)
    let cor = parse(cs.color); const o = opac(e); cor = [cor[0], cor[1], cor[2], cor[3] * o]
    const { cor: bg, img } = fundo(e)
    const cf = mix(cor, bg)
    const rz = ratio(cf, bg)
    const fs = parseFloat(cs.fontSize)
    const corpo = !!e.closest("main, article, [role=main]") && /^(P|LI|BLOCKQUOTE|DD|TD)$/.test(e.tagName) && fs >= 16 && !e.closest("nav, header, footer, button, a, aside, [role=dialog]")
    const limiar = corpo ? 7 : 4.5
    if (rz < limiar) contraste.push({ el: desc(e), ratio: +rz.toFixed(2), limiar, corpo, fs, cor: cs.color, fundo: `rgb(${bg.slice(0, 3).map(Math.round).join(",")})`, img })
  }
  // não-texto: ícones svg e bordas de campos
  const naoTexto = []
  for (const s of document.querySelectorAll("button svg, a svg, [role=button] svg, input, select, textarea, [role=switch], [role=checkbox], [role=radio]")) {
    if (dentroDevtools(s) || !vis(s)) continue
    const { cor: bg } = fundo(s.tagName === "svg" ? s.parentElement : s.parentElement)
    let c
    if (s.tagName === "svg") {
      const cs = getComputedStyle(s)
      const fill = cs.fill && cs.fill !== "none" && !cs.fill.startsWith("url") ? cs.fill : cs.stroke && cs.stroke !== "none" ? cs.stroke : cs.color
      c = parse(fill); if (c[3] === 0) c = parse(cs.color)
      // se o botão-pai tem fundo próprio, compare com ele
      const pb = fundo(s.parentElement).cor
      c = mix([c[0], c[1], c[2], c[3] * opac(s)], pb)
      const rz = ratio(c, pb)
      if (rz < 3) naoTexto.push({ el: "icone em " + desc(s.closest("button,a,[role=button]") ?? s.parentElement), ratio: +rz.toFixed(2) })
    } else {
      const cs = getComputedStyle(s)
      const own = parse(cs.backgroundColor)
      const outer = fundo(s.parentElement).cor
      const bw = parseFloat(cs.borderBottomWidth) + parseFloat(cs.borderTopWidth)
      const borda = mix(parse(cs.borderBottomColor), outer)
      const rzB = bw > 0 ? ratio(borda, outer) : 0
      const rzF = ratio(mix(own, outer), outer)
      if (Math.max(rzB, rzF) < 3 && !["hidden", "submit", "button"].includes(s.type)) naoTexto.push({ el: "limite do campo " + desc(s) + (s.name ? " name=" + s.name : ""), ratio: +Math.max(rzB, rzF).toFixed(2) })
    }
  }
  // ---- alvos
  const alvos = []
  const inter = [...document.querySelectorAll("a[href], button, [role=button], input:not([type=hidden]), select, textarea, [role=tab], [role=switch], [role=checkbox], [role=radio], [role=menuitem], summary")]
  for (const e of inter) {
    if (dentroDevtools(e) || !vis(e)) continue
    const r = e.getBoundingClientRect()
    // link/termo inline no texto corrido: isento
    const bloco = e.closest("p, li, blockquote, dd, td, figcaption")
    const inline = bloco && getComputedStyle(e).display.startsWith("inline") && (bloco.textContent.trim().length > (e.textContent.trim().length + 15))
    if (inline) continue
    if (e.matches("a[href^='#conteudo'], a.skip, [class*=pular]") && (r.left < 0 || r.top < 0 || r.width <= 1)) continue
    if (e.tagName === "INPUT" && ["checkbox", "radio"].includes(e.type)) {
      const lab = e.closest("label") || (e.id && document.querySelector(`label[for="${e.id}"]`))
      if (lab) { const lr = lab.getBoundingClientRect(); if (lr.width >= 44 && lr.height >= 44) continue }
    }
    if (r.width < 44 || r.height < 44) alvos.push({ el: desc(e), w: Math.round(r.width), h: Math.round(r.height) })
  }
  // ---- transbordo
  const sw = document.documentElement.scrollWidth
  const rolagemH = sw > W + 1
  const foraDaTela = []
  const clipAnc = (e) => { let n = e.parentElement; while (n && n !== document.body) { const c = getComputedStyle(n); if (/(hidden|auto|scroll|clip)/.test(c.overflowX)) return n; n = n.parentElement } return null }
  for (const e of document.querySelectorAll("body *")) {
    if (dentroDevtools(e) || !vis(e)) continue
    const r = e.getBoundingClientRect()
    if (r.right > W + 1 || r.left < -1) {
      if (clipAnc(e)) continue
      if (getComputedStyle(e).position === "fixed" && (r.left >= W || r.right <= 0)) continue
      if (e.closest(".sr-only, [class*=sr-only]")) continue
      foraDaTela.push({ el: desc(e), left: Math.round(r.left), right: Math.round(r.right) })
    }
  }
  // texto cortado
  const cortado = []
  for (const e of textos) {
    if (!vis(e)) continue
    const c = getComputedStyle(e)
    const clipX = /(hidden|clip)/.test(c.overflowX) || c.textOverflow === "ellipsis"
    const clipY = /(hidden|clip)/.test(c.overflowY) || (c.webkitLineClamp && c.webkitLineClamp !== "none")
    if (clipX && e.scrollWidth > e.clientWidth + 1) cortado.push({ el: desc(e), tipo: "horizontal", sw: e.scrollWidth, cw: e.clientWidth })
    else if (clipY && e.scrollHeight > e.clientHeight + 2 && e.clientHeight > 0) cortado.push({ el: desc(e), tipo: "vertical", sh: e.scrollHeight, ch: e.clientHeight })
  }
  // sobreposição entre interativos/títulos (não ancestral/descendente)
  const cand = [...document.querySelectorAll("a[href], button, input, select, textarea, h1, h2, h3, [role=button]")].filter((e) => !dentroDevtools(e) && vis(e) && !e.closest("[role=dialog][data-state=closed]"))
  const sobre = []
  const rs = cand.map((e) => [e, e.getBoundingClientRect(), getComputedStyle(e).position])
  for (let i = 0; i < rs.length; i++) for (let j = i + 1; j < rs.length; j++) {
    const [a, ra] = rs[i], [b, rb] = rs[j]
    if (a.contains(b) || b.contains(a)) continue
    const ix = Math.min(ra.right, rb.right) - Math.max(ra.left, rb.left)
    const iy = Math.min(ra.bottom, rb.bottom) - Math.max(ra.top, rb.top)
    if (ix > 4 && iy > 4) {
      // inline links em linhas quebradas geram caixas sobrepostas falsas: ignore se ambos inline no mesmo bloco de texto
      const ia = getComputedStyle(a).display.startsWith("inline") && a.closest("p,li"), ib = getComputedStyle(b).display.startsWith("inline") && b.closest("p,li")
      if (ia && ib) continue
      const fixo = (x) => { let n = x; while (n && n !== document.body) { const c = getComputedStyle(n).position; if (c === "fixed" || c === "sticky") return true; n = n.parentElement } return false }
      sobre.push({ a: desc(a), b: desc(b), area: Math.round(ix * iy), fixo: fixo(a) || fixo(b) })
    }
  }
  return { W, sw, rolagemH, contraste, naoTexto, alvos, foraDaTela: foraDaTela.slice(0, 15), nFora: foraDaTela.length, cortado: cortado.slice(0, 15), nCortado: cortado.length, sobre: sobre.slice(0, 15), nSobre: sobre.length }
}
