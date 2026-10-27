"use client"

/*
 * STUB P0 → dono na onda 1: P4 (busca).
 * Assinatura final congelada: `BuscaCampo({ rotulo, autoFocus, aoEscolher })`.
 * Consumido pela P3 no topo de /mundo e pela P4 no menu.
 * Retorno neutro: não renderiza nada até a P4 entregar a busca.
 */

export interface BuscaCampoProps {
  /** Rótulo visível do campo (padrão "Buscar no Korú"). */
  rotulo?: string
  autoFocus?: boolean
  /** Chamado ao escolher um resultado (ex.: fechar o menu). */
  aoEscolher?: (href: string) => void
}

export function BuscaCampo(props: BuscaCampoProps) {
  void props
  return null
}
