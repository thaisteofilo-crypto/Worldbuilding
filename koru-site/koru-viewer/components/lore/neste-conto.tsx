"use client"

/*
 * STUB P0 → dono na onda 1: P3 (Mundo).
 * Assinatura final congelada: `NesteConto({ personagens })`.
 * Sheet com os personagens citados no texto, 1 toque até a ficha.
 * Retorno neutro: nada.
 */

import type { CharacterSlug } from "@/lib/characters"

export interface NesteContoProps {
  /** Personagens citados no texto, na ordem de aparição. */
  personagens: readonly CharacterSlug[]
}

export function NesteConto(props: NesteContoProps) {
  void props
  return null
}
