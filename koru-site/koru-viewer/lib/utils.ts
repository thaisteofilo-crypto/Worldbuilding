import { clsx, type ClassValue } from "clsx"

/*
 * PERF-03: junção de classes com resolução de conflito, no lugar do
 * tailwind-merge (8 KB gzip no JS inicial de toda rota). Mesma regra dele:
 * a última classe de um grupo vence (`h-9 h-11` → `h-11`), por variante
 * (`md:`, `hover:`) e por `!`. Só conhece as utilidades que o site usa;
 * classe desconhecida passa sem mexer. `scripts/teste-cn.mts` compara com o
 * tailwind-merge, par a par, todas as classes do código. Ao criar um token
 * novo de --text-*, --radius-* ou --shadow-* em app/globals.css, registrar
 * o nome aqui (TAMANHOS/SOMBRAS).
 */
const TAMANHOS =
  "xs|sm|base|lg|xl|[2-9]xl|caps|caps-lg|caption|hero|marca|nav|nav-sheet|obra|read|read-lg|section|section-lg|title|title-lg|ui|leitura|leitura-rotulo|leitura-nota|leitura-lede|leitura-sub|leitura-secao|leitura-titulo"
const SOMBRAS = "2xs|xs|sm|md|lg|xl|2xl|none|inner|float|pill|pill-hover|sheet|marcado|erro"
const LADOS = "t|r|b|l|s|e|x|y|tl|tr|br|bl|ss|se|es|ee"

// [padrão da utilidade sem variante, grupo]. O primeiro que casa decide.
const REGRAS: [RegExp, string][] = [
  [/^(block|inline-block|inline|flex|inline-flex|grid|inline-grid|contents|flow-root|list-item|hidden|table(-.+)?)$/, "display"],
  [/^(static|fixed|absolute|relative|sticky)$/, "position"],
  [/^(visible|invisible|collapse)$/, "visibility"],
  [/^(sr-only|not-sr-only)$/, "sr"],
  [/^(italic|not-italic)$/, "font-style"],
  [/^(underline|overline|line-through|no-underline)$/, "text-decoration"],
  [/^(uppercase|lowercase|capitalize|normal-case)$/, "text-transform"],
  [/^(truncate|text-ellipsis|text-clip)$/, "text-overflow"],
  [/^text-(left|center|right|justify|start|end)$/, "text-align"],
  [/^text-(wrap|nowrap|balance|pretty)$/, "text-wrap"],
  [new RegExp(`^text-(${TAMANHOS})(\\/.+)?$`), "font-size"],
  [/^text-\[(\d|\.|calc|clamp|length:)/, "font-size"],
  [/^text-/, "text-color"],
  [/^font-(thin|extralight|light|normal|medium|semibold|bold|extrabold|black|\[.+\])$/, "font-weight"],
  [/^font-/, "font-family"],
  [/^(inset-x|inset-y|inset|top|right|bottom|left|start|end)-/, "$1"],
  [/^scroll-([mp][xytrblse]?)-/, "scroll-$1"],
  [/^overscroll-([xy])-/, "overscroll-$1"],
  [/^overscroll-/, "overscroll"],
  [/^align-/, "vertical-align"],
  [/^decoration-(\d+|auto|from-font|\[\d.*\])$/, "decoration-w"],
  [/^decoration-(solid|dashed|dotted|double|wavy)$/, "decoration-style"],
  [/^\[([a-z-]+):/, "[$1]"],
  [/^bg-(clip|origin)-/, "bg-$1"],
  [/^border-(collapse|separate)$/, "border-collapse"],
  [/^border-spacing-([xy]-)?/, "border-spacing-$1"],
  [/^(z|order|basis|grow|shrink|leading|tracking|opacity|duration|delay|ease|aspect|whitespace|break|line-clamp|cursor|select|pointer-events|origin|animate|fill|stroke|outline-offset|underline-offset|decoration|columns|object|list|accent|caret|content|will-change|touch|scroll|appearance|mix-blend|isolation|backdrop-blur|blur)-/, "$1"],
  [/^outline$/, "outline-w"],
  [/^(grow|shrink|isolate)$/, "$1"],
  [/^resize(-.+)?$/, "resize"],
  [/^(col|row)-span-/, "$1-span"],
  [/^(col|row)-(start|end)-/, "$1-$2"],
  [/^(col|row)-/, "$1-span"],
  [/^grid-(cols|rows|flow)-/, "grid-$1"],
  [/^auto-(cols|rows)-/, "auto-$1"],
  [/^flex-(row|col|row-reverse|col-reverse)$/, "flex-direction"],
  [/^flex-(wrap|nowrap|wrap-reverse)$/, "flex-wrap"],
  [/^flex-/, "flex"],
  [/^gap-(x|y)-/, "gap-$1"],
  [/^gap-/, "gap"],
  [/^space-(x|y)-/, "space-$1"],
  [/^justify-(items|self)-/, "justify-$1"],
  [/^justify-/, "justify-content"],
  [/^place-(content|items|self)-/, "place-$1"],
  [/^(content|items|self)-/, "align-$1"],
  [/^([pm])([xytrblse]?)-/, "$1$2"],
  [/^(size|w|h|min-w|min-h|max-w|max-h)-/, "$1"],
  [/^overflow-([xy])-/, "overflow-$1"],
  [/^overflow-/, "overflow"],
  [/^bg-(fixed|local|scroll)$/, "bg-attachment"],
  [/^bg-(no-repeat|repeat.*)$/, "bg-repeat"],
  [/^bg-(auto|cover|contain)$/, "bg-size"],
  [/^bg-(center|top|bottom|left|right|left-top|left-bottom|right-top|right-bottom)$/, "bg-position"],
  [/^bg-(none|linear-.+|radial.*|conic.*|gradient-.+)$/, "bg-image"],
  [/^bg-/, "bg-color"],
  [/^border-(solid|dashed|dotted|double|hidden|none)$/, "border-style"],
  [new RegExp(`^border-(${LADOS})(-(\\d+|\\[\\d.*\\]))?$`), "border-w-$1"],
  [/^border(-(\d+|\[\d.*\]))?$/, "border-w"],
  [new RegExp(`^border-(${LADOS})-`), "border-color-$1"],
  [/^border-/, "border-color"],
  [new RegExp(`^rounded-(${LADOS})(-.+)?$`), "rounded-$1"],
  [/^rounded(-.+)?$/, "rounded"],
  [new RegExp(`^shadow(-(${SOMBRAS}))?$`), "shadow"],
  [/^shadow-\[\d/, "shadow"],
  [/^shadow-/, "shadow-color"],
  [/^ring-offset-(\d+|\[\d.*\])$/, "ring-offset-w"],
  [/^ring-offset-/, "ring-offset-color"],
  [/^ring(-(\d+|\[\d.*\]))?$/, "ring-w"],
  [/^ring-/, "ring-color"],
  [/^outline-(\d+|\[\d.*\])$/, "outline-w"],
  [/^outline-(solid|dashed|dotted|double|none|hidden)$/, "outline-style"],
  [/^outline-/, "outline-color"],
  [/^(translate|scale)-([xyz])-/, "$1-$2"],
  [/^(translate|scale|rotate|skew)-/, "$1"],
  [/^transition(-.+)?$/, "transition"],
]

// Grupo que, quando vem depois, também derruba estes (p-4 vence px-2).
const CONFLITOS: Record<string, string[]> = {
  p: ["px", "py", "pt", "pr", "pb", "pl", "ps", "pe"],
  px: ["pr", "pl"],
  py: ["pt", "pb"],
  m: ["mx", "my", "mt", "mr", "mb", "ml", "ms", "me"],
  mx: ["mr", "ml"],
  my: ["mt", "mb"],
  size: ["w", "h"],
  inset: ["inset-x", "inset-y", "top", "right", "bottom", "left", "start", "end"],
  "inset-x": ["right", "left"],
  "inset-y": ["top", "bottom"],
  gap: ["gap-x", "gap-y"],
  overflow: ["overflow-x", "overflow-y"],
  overscroll: ["overscroll-x", "overscroll-y"],
  "font-size": ["leading"],
  "line-clamp": ["display", "overflow"],
  flex: ["grow", "shrink", "basis"],
  rounded: LADOS.split("|").map((l) => `rounded-${l}`),
  "border-w": LADOS.split("|").map((l) => `border-w-${l}`),
  "border-color": LADOS.split("|").map((l) => `border-color-${l}`),
  "border-w-x": ["border-w-l", "border-w-r", "border-w-s", "border-w-e"],
  "border-w-y": ["border-w-t", "border-w-b"],
  "rounded-t": ["rounded-tl", "rounded-tr"],
  "rounded-b": ["rounded-bl", "rounded-br"],
  "rounded-l": ["rounded-tl", "rounded-bl"],
  "rounded-r": ["rounded-tr", "rounded-br"],
}

function grupoDe(base: string): string | null {
  const b = base.replace(/^-/, "")
  for (const [re, g] of REGRAS) {
    const m = b.match(re)
    if (m) return g.replace(/\$(\d)/g, (_, i) => m[Number(i)] ?? "")
  }
  return null
}

// Divide "md:hover:!px-2" em variantes e base, sem cortar dentro de [].
function partes(classe: string): [string, string] {
  let prof = 0
  let corte = -1
  for (let i = 0; i < classe.length; i++) {
    const c = classe[i]
    if (c === "[" || c === "(") prof++
    else if (c === "]" || c === ")") prof--
    else if (c === ":" && prof === 0) corte = i
  }
  const variantes = corte < 0 ? "" : classe.slice(0, corte).split(":").sort().join(":")
  let base = classe.slice(corte + 1)
  let imp = ""
  if (base.startsWith("!")) {
    imp = "!"
    base = base.slice(1)
  } else if (base.endsWith("!")) {
    imp = "!"
    base = base.slice(0, -1)
  }
  return [variantes + imp, base]
}

function mesclar(classes: string): string {
  const lista = classes.split(/\s+/).filter(Boolean)
  const vistos = new Set<string>()
  const fica: string[] = []
  for (let i = lista.length - 1; i >= 0; i--) {
    const c = lista[i]
    const [pre, base] = partes(c)
    const g = grupoDe(base)
    if (g) {
      if (vistos.has(pre + "|" + g)) continue
      vistos.add(pre + "|" + g)
      for (const o of CONFLITOS[g] ?? []) vistos.add(pre + "|" + o)
    } else if (vistos.has("=" + c)) continue
    else vistos.add("=" + c)
    fica.push(c)
  }
  return fica.reverse().join(" ")
}

export function cn(...inputs: ClassValue[]) {
  return mesclar(clsx(inputs))
}
