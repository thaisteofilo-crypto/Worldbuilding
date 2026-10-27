/*
 * STUB P0 → dono na onda 1: P2.
 * Assinatura final congelada: `Sumario({ itens, obra, titulo })`.
 * Provisório: lista de âncoras em <nav aria-label="Sumário">.
 */

import type { Obra } from "@/lib/contracts"
import type { ItemSumario } from "@/components/leitura/leitura-shell"

export interface SumarioProps {
  itens: readonly ItemSumario[]
  obra: Obra
  /** Título do painel (padrão "Sumário"). */
  titulo?: string
}

export function Sumario({ itens, titulo = "Sumário" }: SumarioProps) {
  if (itens.length === 0) return null
  return (
    <nav aria-label="Sumário" className="rounded-md border border-ink bg-mist-100 px-5 py-3">
      <p className="mb-2 font-serif text-ui font-bold uppercase tracking-[0.25em]">{titulo}</p>
      <ul className="flex flex-col">
        {itens.map((item) => (
          <li key={item.id} className="border-t border-mist-200 first:border-t-0">
            <a href={`#${item.id}`} className="flex min-h-11 items-center text-ui">
              {item.titulo}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  )
}
