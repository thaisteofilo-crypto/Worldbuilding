/*
 * STUB P0 → dono na onda 1: P2. Também usado pela P3 na bíblia.
 * Assinatura final congelada: `LeituraShell(props: LeituraShellProps)`.
 * Provisório: capa granulada, título e coluna de leitura em serifa.
 */

import * as React from "react"

import type { Obra } from "@/lib/contracts"
import { coresDoPersonagem } from "@/lib/characters"
import { CapaGranulada } from "@/components/koru/capa-granulada"

export interface ItemSumario {
  /** id do h2 no texto (âncora). */
  id: string
  titulo: string
}

export interface LeituraShellProps {
  obra: Obra
  /** Título exibido no h1. */
  titulo: string
  /** Linha curta junto do título (ex.: "Conto de Amara"). */
  subtitulo?: string
  /** Itens do sumário, na ordem do texto. */
  sumario: readonly ItemSumario[]
  /** Capa granulada no topo (false na bíblia, que é técnica). */
  capa?: boolean
  /** Conteúdo extra do painel (ex.: <NesteConto/> da P3). */
  extras?: React.ReactNode
  /** Bloco final (normalmente <FimDeTexto/>). */
  fim?: React.ReactNode
  children: React.ReactNode
}

export function LeituraShell({ obra, titulo, subtitulo, capa = true, extras, fim, children }: LeituraShellProps) {
  const dissolucao = obra.personagem ? Boolean(coresDoPersonagem(obra.personagem)?.dissolucao) : false
  return (
    <article data-slot="leitura-shell" data-obra={obra.slug}>
      {capa && (
        <div className="relative -mx-0 h-[38svh] max-h-[55svh] overflow-hidden">
          <CapaGranulada
            slug={obra.slug}
            a={obra.cores[0]}
            b={obra.cores[1]}
            variante={dissolucao ? "dissolucao" : "padrao"}
          />
        </div>
      )}
      <header className="site-container py-10 text-center">
        <h1 className="font-serif text-title font-medium md:text-title-lg">{titulo}</h1>
        {subtitulo && <p className="mt-3 text-ui font-bold uppercase tracking-[0.14em]">{subtitulo}</p>}
      </header>
      <div className="site-container">
        <div className="mx-auto max-w-[70ch] font-serif text-read lg:text-read-lg">{children}</div>
        {extras}
      </div>
      {fim}
    </article>
  )
}
