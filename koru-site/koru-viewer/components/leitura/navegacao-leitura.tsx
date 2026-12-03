"use client"

/*
 * Dados do sumário que o servidor já sabe (PERF-03): a lista de capítulos do
 * livro, com o rótulo pronto, e a cor da bolinha da obra. Assim o catálogo
 * (lib/navigation) e os utilitários de texto não vão para o JS do leitor.
 * O contexto atravessa o portal do sheet do mobile.
 */

import * as React from "react"

export interface CapituloSumario {
  slug: string
  href: string
  /** "I · Título" (o epílogo vem só com o título). */
  texto: string
}

export interface NavegacaoLeitura {
  /** Cor da bolinha da obra (IDV-09). */
  cor: string
  /** Capítulos do livro, na ordem; vazio fora do livro. */
  capitulos: readonly CapituloSumario[]
}

const Contexto = React.createContext<NavegacaoLeitura>({ cor: "var(--color-paper)", capitulos: [] })

export function ProvedorNavegacao({ valor, children }: { valor: NavegacaoLeitura; children: React.ReactNode }) {
  return <Contexto.Provider value={valor}>{children}</Contexto.Provider>
}

export const useNavegacaoLeitura = () => React.useContext(Contexto)
