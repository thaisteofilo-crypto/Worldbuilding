/*
 * Plugin remark do glossário (P3, LEI-08). Ligado pela P2 em lib/mdx-options.ts
 * e pela bíblia. Marca só a primeira ocorrência de cada termo de lib/glossary.ts
 * por texto, trocando-a por <GlossarioTermo termo="…">…</GlossarioTermo>.
 * O componente precisa estar no mapa do MDX (`GlossarioTermo`).
 *
 * Não marca dentro de títulos, links, código, tabelas nem de outro JSX.
 * Aliases contam como o mesmo termo ("Azuris" e "Azuri" marcam uma vez só).
 * Idempotente: se rodar duas vezes, os termos já marcados ficam como estão.
 * Sem dependências: percorre a árvore mdast à mão.
 */

import { getGlossaryEntry, regexDosTermos } from "./glossary"

export interface GlossaryRemarkOptions {
  /** Marca só a primeira ocorrência de cada termo (padrão true). */
  primeiraOcorrencia?: boolean
}

type Transformer = (tree: unknown) => void

interface No {
  type: string
  value?: string
  name?: string | null
  attributes?: { type: string; name: string; value?: unknown }[]
  children?: No[]
}

/** Nós cujo conteúdo nunca recebe marcação. */
const PULAR = new Set([
  "heading",
  "link",
  "linkReference",
  "code",
  "inlineCode",
  "table",
  "mdxJsxFlowElement",
  "mdxJsxTextElement",
  "mdxFlowExpression",
  "mdxTextExpression",
  "mdxjsEsm",
  "html",
  "yaml",
  "definition",
])

export const NOME_COMPONENTE = "GlossarioTermo"

function termoMarcado(no: No): string | null {
  if (no.type !== "mdxJsxTextElement" || no.name !== NOME_COMPONENTE) return null
  const attr = no.attributes?.find((a) => a.name === "termo")
  return typeof attr?.value === "string" ? attr.value : null
}

/** Termos já marcados numa árvore (para não marcar de novo na 2ª passada). */
function coletarMarcados(no: No, usados: Set<string>) {
  const t = termoMarcado(no)
  if (t) usados.add(t)
  for (const filho of no.children ?? []) coletarMarcados(filho, usados)
}

function marcar(termo: string, texto: string): No {
  return {
    type: "mdxJsxTextElement",
    name: NOME_COMPONENTE,
    attributes: [{ type: "mdxJsxAttribute", name: "termo", value: termo }],
    children: [{ type: "text", value: texto }],
  }
}

export function glossaryRemark(opcoes: GlossaryRemarkOptions = {}): Transformer {
  const primeira = opcoes.primeiraOcorrencia ?? true
  return (tree: unknown) => {
    const raiz = tree as No
    const usados = new Set<string>()
    coletarMarcados(raiz, usados)
    const regex = regexDosTermos()

    function partirTexto(valor: string): No[] | null {
      const partes: No[] = []
      let cursor = 0
      regex.lastIndex = 0
      let m: RegExpExecArray | null
      while ((m = regex.exec(valor))) {
        const entrada = getGlossaryEntry(m[0])
        if (!entrada) continue
        if (primeira && usados.has(entrada.term)) continue
        usados.add(entrada.term)
        if (m.index > cursor) partes.push({ type: "text", value: valor.slice(cursor, m.index) })
        partes.push(marcar(entrada.term, m[0]))
        cursor = m.index + m[0].length
      }
      if (partes.length === 0) return null
      if (cursor < valor.length) partes.push({ type: "text", value: valor.slice(cursor) })
      return partes
    }

    function visitar(no: No) {
      if (!no.children || PULAR.has(no.type)) return
      const novos: No[] = []
      let mudou = false
      for (const filho of no.children) {
        if (filho.type === "text" && typeof filho.value === "string") {
          const partes = partirTexto(filho.value)
          if (partes) {
            novos.push(...partes)
            mudou = true
            continue
          }
        } else {
          visitar(filho)
        }
        novos.push(filho)
      }
      if (mudou) no.children = novos
    }

    visitar(raiz)
  }
}
