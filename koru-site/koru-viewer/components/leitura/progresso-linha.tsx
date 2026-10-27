"use client"

/*
 * Linha de progresso do sumário (LEI-07): preto que cresce sobre trilho
 * sage, observando a janela. Decorativa (aria-hidden): não anuncia nada
 * durante a rolagem (A11Y-06) e nunca vira porcentagem.
 */

import { useEstadoLeitura } from "@/lib/reading/observador-paragrafos"

export function ProgressoLinha() {
  const { progresso } = useEstadoLeitura()
  return (
    <div aria-hidden="true" data-slot="progresso-linha" className="h-0.5 w-full bg-mist-200">
      <div
        data-progresso={progresso.toFixed(3)}
        className="h-full origin-left bg-ink"
        style={{ transform: `scaleX(${progresso})` }}
      />
    </div>
  )
}
