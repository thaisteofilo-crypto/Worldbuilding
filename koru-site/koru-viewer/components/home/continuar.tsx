"use client"

/*
 * STUB P0 → dono na onda 1: P1.
 * Assinatura final congelada: `Continuar({ padrao })`.
 * Lê o progresso (localStorage + getProgresso()) e troca "Ler" por
 * "Continuar: [título]". Retorno neutro: nada.
 */

import type { Obra } from "@/lib/contracts"

export interface ContinuarProps {
  /** Obra mostrada quando não há progresso salvo. */
  padrao: Obra
}

export function Continuar(props: ContinuarProps) {
  void props
  return null
}
