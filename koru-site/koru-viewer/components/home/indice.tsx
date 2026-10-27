/*
 * STUB P0 → dono na onda 1: P1.
 * Assinatura final congelada: `Indice({ obras, lidos })`.
 * Tabela com 1 linha por obra, linha inteira como único link. Retorno neutro: nada.
 */

import type { Obra } from "@/lib/contracts"

export interface IndiceProps {
  obras: readonly Obra[]
  /** Slugs do catálogo já lidos (selo "lido"). */
  lidos?: readonly string[]
}

export function Indice(props: IndiceProps) {
  void props
  return null
}
