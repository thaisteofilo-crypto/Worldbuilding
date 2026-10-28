// Utilitários puros compartilhados entre server (páginas, mdx-components)
// e client. Sem dependências externas.

interface TocHeading {
  id: string
  text: string
  level: number
}

/**
 * Slug simples e estável: minúsculas, sem acentos, hífens.
 * Usado tanto para gerar ids nos headings (mdx-components)
 * quanto para extrair o sumário no server — precisa ser idêntico nos dois.
 */
export function slugify(text: string): string {
  return text
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
}

/**
 * Extrai o texto puro de uma árvore de ReactNode (children de um heading).
 * Implementação recursiva sem importar React — funciona em RSC e client.
 */
export function extractText(node: unknown): string {
  if (node == null || typeof node === "boolean") return ""
  if (typeof node === "string" || typeof node === "number") return String(node)
  if (Array.isArray(node)) return node.map(extractText).join("")
  if (typeof node === "object" && "props" in (node as object)) {
    return extractText((node as { props?: { children?: unknown } }).props?.children)
  }
  return ""
}

/** Remove formatação inline de markdown para igualar o texto renderizado. */
function cleanInlineMarkdown(text: string): string {
  return text
    .replace(/!\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/`([^`]*)`/g, "$1")
    .replace(/\*\*([^*]+)\*\*/g, "$1")
    .replace(/\*([^*]+)\*/g, "$1")
    .replace(/__([^_]+)__/g, "$1")
    .replace(/_([^_]+)_/g, "$1")
    .trim()
}

/**
 * Extrai headings h2/h3 do markdown bruto (linhas `## ` / `### `),
 * ignorando blocos de código. Os ids gerados batem com os ids que
 * mdx-components atribui aos headings renderizados.
 */
export function extractHeadings(markdown: string): TocHeading[] {
  const headings: TocHeading[] = []
  let inCode = false

  for (const line of markdown.split("\n")) {
    if (/^(```|~~~)/.test(line.trim())) {
      inCode = !inCode
      continue
    }
    if (inCode) continue

    const m = line.match(/^(#{2,3})\s+(.+?)\s*#*\s*$/)
    if (!m) continue

    const text = cleanInlineMarkdown(m[2])
    if (!text) continue
    const id = slugify(text)
    if (!id) continue

    headings.push({ id, text, level: m[1].length })
  }

  return headings
}

/* ─── Leitura (P2) ─────────────────────────────────────────────────── */

interface TextoPreparado {
  /** Markdown do corpo, sem o título e sem resíduos acima dele. */
  corpo: string
  /** Linha curta em itálico logo abaixo do título ("A graça de receber..."). */
  epigrafe: string | null
}

/** Subtítulo do livro repetido no topo de cada capítulo: vira ruído na leitura. */
const EPIGRAFES_REDUNDANTES = new Set(["a historia de temiku"])

/**
 * Prepara o markdown de um texto literário para a página de leitura,
 * sem alterar o arquivo em content/ (só a apresentação):
 * - o título (`# ...`) vem do layout, então a linha `#` do topo sai, junto
 *   com qualquer resíduo de edição acima dela (blocos de teste do editor);
 * - a linha em itálico logo depois do título vira a epígrafe do cabeçalho
 *   ("*Korú, A graça de receber...*" → "A graça de receber...");
 * - o fio `---` logo depois do título sai (o cabeçalho já separa);
 * - outros `# ` no meio do texto viram `## ` (um único h1 por página).
 */
export function prepararTexto(markdown: string): TextoPreparado {
  const linhas = markdown.replace(/\r\n?/g, "\n").split("\n")

  // 1. Título no topo (até 12 linhas não vazias): descarta tudo até ele.
  let inicio = 0
  let naoVazias = 0
  for (let i = 0; i < linhas.length && naoVazias < 12; i++) {
    const l = linhas[i].trim()
    if (!l) continue
    naoVazias++
    if (/^#\s+\S/.test(l)) {
      inicio = i + 1
      break
    }
  }

  // 2. Epígrafe e fio logo abaixo do título.
  let epigrafe: string | null = null
  let i = inicio
  while (i < linhas.length) {
    const l = linhas[i].trim()
    if (!l) {
      i++
      continue
    }
    const italico = l.match(/^\*([^*].*[^*])\*$/) ?? l.match(/^_([^_].*[^_])_$/)
    if (italico && inicio > 0 && epigrafe === null && i - inicio < 4) {
      const texto = italico[1].replace(/^Kor[uú],\s*/i, "").trim()
      const chave = slugify(texto).replace(/-/g, " ")
      epigrafe = EPIGRAFES_REDUNDANTES.has(chave) ? "" : texto
      i++
      continue
    }
    if (/^(-{3,}|\*{3,}|_{3,})$/.test(l)) {
      i++
      continue
    }
    break
  }

  // 3. Demais h1 viram h2, fora de blocos de código.
  let emCodigo = false
  const corpo = linhas
    .slice(i)
    .map((linha) => {
      if (/^(```|~~~)/.test(linha.trim())) emCodigo = !emCodigo
      if (!emCodigo && /^#\s+\S/.test(linha)) return `#${linha}`
      return linha
    })
    .join("\n")

  return { corpo, epigrafe: epigrafe || null }
}

/**
 * Itens do sumário: os h2 do texto preparado, com os mesmos ids do render.
 * Textos com menos de 2 h2 (partes da bíblia organizadas em h3) usam os h3
 * como seções, para o sumário nunca sair vazio (LEI-07). Rótulo só com
 * numeral ("VI.") vira o numeral limpo ("VI").
 */
export function itensDoSumario(corpo: string): { id: string; titulo: string }[] {
  const todos = extractHeadings(corpo)
  const h2 = todos.filter((h) => h.level === 2)
  const escolhidos = h2.length >= 2 ? h2 : todos.filter((h) => h.level === 3).length >= 2 ? todos : h2
  return escolhidos.map((h) => ({ id: h.id, titulo: limparRotulo(h.text) }))
}

function limparRotulo(titulo: string): string {
  const so = titulo.trim().match(/^([IVXLCDM]+|\d+)[.:)]?$/)
  return so ? so[1] : titulo
}

interface RotuloSecao {
  /** Numeral do rótulo ("I", "12"); null quando não há. */
  numeral: string | null
  /** Texto do rótulo sem o numeral (pode ser vazio: "VI."). */
  texto: string
}

/** Separa "I. A escuta" em numeral "I" e texto "A escuta". */
export function separarRotulo(titulo: string): RotuloSecao {
  const m = titulo.trim().match(/^([IVXLCDM]+|\d+)(?:[.,:)]|\s+[·—–-])\s*(.*)$/)
  if (m) return { numeral: m[1], texto: m[2].trim() }
  const so = titulo.trim().match(/^([IVXLCDM]+|\d+)\.?$/)
  if (so) return { numeral: so[1], texto: "" }
  return { numeral: null, texto: titulo.trim() }
}

/** Numeral romano de 1 a 39 (capítulos do livro). */
export function romano(n: number): string {
  const tabela: [number, string][] = [
    [10, "X"],
    [9, "IX"],
    [5, "V"],
    [4, "IV"],
    [1, "I"],
  ]
  let resto = n
  let saida = ""
  for (const [valor, simbolo] of tabela) {
    while (resto >= valor) {
      saida += simbolo
      resto -= valor
    }
  }
  return saida
}

/**
 * Aproximação do número de parágrafos que o MDX vai gerar (blocos de texto
 * separados por linha em branco). Usada só para o áudio de demonstração do
 * modo offline; a contagem real é a dos ids p-N no HTML.
 */
export function contarParagrafos(corpo: string): number {
  let n = 0
  let emCodigo = false
  for (const bloco of corpo.split(/\n\s*\n/)) {
    const b = bloco.trim()
    if (!b) continue
    if (/^(```|~~~)/.test(b)) {
      emCodigo = !emCodigo
      continue
    }
    if (emCodigo) continue
    if (/^(#{1,6}\s|\||-{3,}$|\*{3,}$|<)/.test(b)) continue
    n++
  }
  return n
}

/**
 * Personagens citados no texto, na ordem da primeira aparição
 * (alimenta o painel "Neste conto" da P3).
 */
export function personagensCitados<T extends string>(corpo: string, nomes: Readonly<Record<T, string>>): T[] {
  const achados: { slug: T; pos: number }[] = []
  for (const slug of Object.keys(nomes) as T[]) {
    const nome = nomes[slug].replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
    const m = new RegExp(`(^|[^\\p{L}])${nome}(?![\\p{L}])`, "u").exec(corpo)
    if (m) achados.push({ slug, pos: m.index })
  }
  return achados.sort((a, b) => a.pos - b.pos).map((a) => a.slug)
}
