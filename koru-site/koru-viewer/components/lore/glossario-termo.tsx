"use client"

/*
 * Termo do glossário marcado no texto (P3, LEI-08).
 * Assinatura congelada: `GlossarioTermo({ termo, children })`.
 * Gerado por lib/glossary-remark.ts na primeira ocorrência de cada termo.
 * Um toque abre o painel (sheet ≤ 40% no mobile, popover no desktop) sem
 * navegar; Esc ou tocar fora fecha e o foco volta ao termo.
 * Termo desconhecido: devolve o texto como está.
 */

import * as React from "react"

import { getGlossaryEntry } from "@/lib/glossary"
import { CLASSE_TERMO, GlossarioPainel } from "@/components/lore/glossario-sheet"

export interface GlossarioTermoProps {
  /** Termo canônico em lib/glossary.ts (ex.: "Bomi Veh"). */
  termo: string
  children: React.ReactNode
}

export function GlossarioTermo({ termo, children }: GlossarioTermoProps) {
  const entrada = getGlossaryEntry(termo)
  if (!entrada) return <>{children}</>
  return (
    <GlossarioPainel
      entrada={entrada}
      gatilho={
        <button type="button" data-glossario-termo={entrada.term} className={CLASSE_TERMO}>
          {children}
        </button>
      }
    />
  )
}
