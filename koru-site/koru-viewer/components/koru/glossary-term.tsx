/*
 * LEGADO (P3 → a P8 apaga). Substituído por components/lore/glossario-termo.tsx,
 * que o plugin lib/glossary-remark.ts aplica só na primeira ocorrência.
 * O mdx-components antigo ainda importa este nome até a P2 trocar o mapa:
 * por isso ele devolve só o texto, para não marcar todas as ocorrências.
 */

import type * as React from "react"

interface GlossaryTermProps {
  term: string
  definition: string
  category: string
  children: React.ReactNode
}

export function GlossaryTerm({ children }: GlossaryTermProps) {
  return <>{children}</>
}
