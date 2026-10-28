/**
 * Colagem limpa vinda do Google Docs e do Word (ADM-05).
 *
 * Mantém o que é estrutura (negrito, sublinhado, títulos, listas, citações,
 * links, quebras) e joga fora o resto: estilos inline, classes, fontes, cores,
 * comentários condicionais do Office, `<o:p>`, o `<b>` invisível que o
 * Google Docs põe em volta de tudo.
 */

const MANTER_ATRIBUTOS: Record<string, string[]> = {
  A: ['href'],
  IMG: ['src', 'alt'],
  TD: ['colspan', 'rowspan'],
  TH: ['colspan', 'rowspan'],
  OL: ['start'],
}

const DESEMBRULHAR = new Set(['SPAN', 'FONT', 'DIV', 'SECTION', 'ARTICLE', 'CENTER', 'O:P'])
const REMOVER = 'style, script, meta, link, title, xml, head, colgroup, col'

function desembrulhar(el: Element) {
  const pai = el.parentNode
  if (!pai) return
  while (el.firstChild) pai.insertBefore(el.firstChild, el)
  pai.removeChild(el)
}

function envolver(el: Element, tag: string) {
  const doc = el.ownerDocument
  const novo = doc.createElement(tag)
  while (el.firstChild) novo.appendChild(el.firstChild)
  el.appendChild(novo)
}

function pesoNegrito(estilo: string): boolean | null {
  const m = estilo.match(/font-weight\s*:\s*([a-z0-9]+)/i)
  if (!m) return null
  const v = m[1].toLowerCase()
  if (v === 'bold' || v === 'bolder') return true
  const n = Number(v)
  return Number.isFinite(n) ? n >= 600 : false
}

function nivelTituloWord(classe: string, estilo: string): number | null {
  if (/MsoTitle/i.test(classe)) return 1
  const m = classe.match(/MsoHeading(\d)/i) || estilo.match(/mso-outline-level\s*:\s*(\d)/i)
  return m ? Math.min(6, Number(m[1])) : null
}

/** Word cola listas como parágrafos `MsoListParagraph*` com o marcador escrito. */
function converterListasWord(body: HTMLElement) {
  const paragrafos = Array.from(body.querySelectorAll('p')).filter((p) =>
    /MsoListParagraph/i.test(p.getAttribute('class') ?? '') || /mso-list\s*:/i.test(p.getAttribute('style') ?? ''),
  )
  let lista: HTMLElement | null = null
  let anterior: Element | null = null
  for (const p of paragrafos) {
    const texto = (p.textContent ?? '').trim()
    const numerada = /^\(?\d+[.)]\s/.test(texto) || /^[a-z][.)]\s/i.test(texto)
    // remove o marcador ("·", "o", "1.") que o Word escreve dentro do parágrafo
    p.querySelectorAll('[style*="mso-list:Ignore"], [style*="mso-list: Ignore"]').forEach((s) => s.remove())
    const primeiro = p.firstChild
    if (primeiro && primeiro.nodeType === 3) {
      primeiro.textContent = (primeiro.textContent ?? '').replace(/^\s*([·•o§▪\-–]|\(?\d+[.)]|[a-z][.)])\s+/i, '')
    }
    const tag = numerada ? 'OL' : 'UL'
    const continua = lista && anterior && anterior.nextElementSibling === p && lista.tagName === tag
    if (!continua) {
      lista = p.ownerDocument.createElement(tag)
      p.parentNode?.insertBefore(lista, p)
    }
    const li = p.ownerDocument.createElement('li')
    while (p.firstChild) li.appendChild(p.firstChild)
    lista!.appendChild(li)
    anterior = lista
    p.remove()
  }
}

export function limparHtmlColado(html: string): string {
  if (typeof DOMParser === 'undefined') return html
  const doc = new DOMParser().parseFromString(html, 'text/html')
  const body = doc.body

  // Comentários (inclui os condicionais do Word: <!--[if !supportLists]-->).
  const walker = doc.createTreeWalker(body, NodeFilter.SHOW_COMMENT)
  const comentarios: Node[] = []
  while (walker.nextNode()) comentarios.push(walker.currentNode)
  comentarios.forEach((c) => c.parentNode?.removeChild(c))

  body.querySelectorAll(REMOVER).forEach((n) => n.remove())
  body.querySelectorAll('*').forEach((el) => {
    if (el.tagName.includes(':')) desembrulhar(el) // <o:p>, <w:...>
  })

  // Google Docs: <b id="docs-internal-guid-…" style="font-weight:normal"> envolve tudo.
  body.querySelectorAll('b, strong').forEach((b) => {
    const estilo = b.getAttribute('style') ?? ''
    if (/^docs-internal-guid/.test(b.id) || pesoNegrito(estilo) === false) desembrulhar(b)
  })

  converterListasWord(body)

  // Títulos do Word e o "Título" do Google Docs.
  body.querySelectorAll('p').forEach((p) => {
    const nivel = nivelTituloWord(p.getAttribute('class') ?? '', p.getAttribute('style') ?? '')
    const gdocsTitulo = /\btitle\b/.test(p.getAttribute('class') ?? '')
    const n = nivel ?? (gdocsTitulo ? 1 : null)
    if (!n) return
    const h = doc.createElement(`h${n}`)
    while (p.firstChild) h.appendChild(p.firstChild)
    p.replaceWith(h)
  })

  // Estilos inline que carregam sentido viram marcas de verdade.
  body.querySelectorAll('span').forEach((span) => {
    const estilo = span.getAttribute('style') ?? ''
    if (pesoNegrito(estilo)) envolver(span, 'strong')
    if (/font-style\s*:\s*italic/i.test(estilo)) envolver(span, 'em')
    if (/text-decoration[^;]*underline/i.test(estilo)) envolver(span, 'u')
    if (/text-decoration[^;]*line-through/i.test(estilo)) envolver(span, 's')
  })

  // Títulos não precisam de negrito por dentro (Google Docs às vezes põe).
  body.querySelectorAll('h1 strong, h2 strong, h3 strong, h4 strong, h1 b, h2 b, h3 b, h4 b').forEach(desembrulhar)

  // Atributos: só os que têm sentido.
  body.querySelectorAll('*').forEach((el) => {
    const manter = MANTER_ATRIBUTOS[el.tagName] ?? []
    for (const attr of Array.from(el.attributes)) {
      if (!manter.includes(attr.name)) el.removeAttribute(attr.name)
    }
  })

  body.querySelectorAll('*').forEach((el) => {
    if (DESEMBRULHAR.has(el.tagName)) desembrulhar(el)
  })

  // Parágrafo dentro de item de lista (Google Docs) vira só o texto do item.
  body.querySelectorAll('li > p').forEach(desembrulhar)

  // Links do Google com rastreio: https://www.google.com/url?q=<destino>
  body.querySelectorAll('a[href]').forEach((a) => {
    const href = a.getAttribute('href') ?? ''
    const m = href.match(/^https?:\/\/www\.google\.com\/url\?q=([^&]+)/)
    if (m) a.setAttribute('href', decodeURIComponent(m[1]))
  })

  // Parágrafos vazios e &nbsp; soltos do Word.
  body.querySelectorAll('p').forEach((p) => {
    if (!(p.textContent ?? '').replace(/ /g, ' ').trim() && !p.querySelector('img, br')) p.remove()
  })

  return body.innerHTML
}
