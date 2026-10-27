import remarkGfm from "remark-gfm"

import { glossaryRemark } from "@/lib/glossary-remark"

/*
 * Pipeline MDX da leitura (P2).
 * - remark-gfm: tabelas, riscado etc.
 * - glossaryRemark (P3): marca a primeira ocorrência de cada termo do mundo
 *   como <GlossarioTermo termo="..."> (LEI-08).
 * - rehypeParagrafos: dá a cada <p> um id estável "p-N" na ordem do texto.
 *   É a âncora da retomada (LEI-02), do mapa de áudio (AUD-05) e dos
 *   eventos de leitura (ANL-01). O mesmo texto gera sempre os mesmos ids.
 */

interface NoHast {
  type: string
  tagName?: string
  properties?: Record<string, unknown>
  children?: NoHast[]
}

export function rehypeParagrafos() {
  return (arvore: NoHast) => {
    let n = 0
    const visitar = (no: NoHast) => {
      if (no.type === "element" && no.tagName === "p") {
        n += 1
        no.properties = { ...(no.properties ?? {}), id: `p-${n}` }
      }
      no.children?.forEach(visitar)
    }
    visitar(arvore)
  }
}

export const mdxOptions = {
  mdxOptions: {
    remarkPlugins: [remarkGfm, glossaryRemark],
    rehypePlugins: [rehypeParagrafos],
  },
}
