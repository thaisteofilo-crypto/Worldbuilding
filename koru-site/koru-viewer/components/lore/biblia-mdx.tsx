/*
 * Peças do MDX da bíblia (P3, MUN-03). R6 (TIP-05): a bíblia usa o MESMO
 * mapa do livro e dos contos (components/koru/mdx-components.tsx, criarMdx):
 * tabela em contêiner rotulado e contado por página, cabeçalhos com scope,
 * pilha no celular, letra de nota. Este arquivo só mantém o nome antigo.
 */

import type { MDXComponents } from "mdx/types"

import { criarMdx } from "@/components/koru/mdx-components"

/** Componentes da bíblia; crie um por página renderizada (contador de rótulos). */
export function criarBibliaMdx(): MDXComponents {
  return criarMdx()
}
