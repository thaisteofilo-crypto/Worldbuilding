"use client"

/*
 * Conteúdo do sheet "Sumário" (R6: CTL-01, PAR-02, PAR-05, PAR-06): o
 * sumário com a linha de progresso e os extras da obra (ex.: "Neste
 * conto"). Igual nos 4 tipos de leitura e nas 2 larguras.
 *
 * Ouvir, tamanho da letra e as ações raras (conversar, modo imersivo,
 * voltar ao topo) moram na caixa de controles
 * (components/leitura/controles-leitura.tsx), não aqui. O antigo painel
 * lateral do desktop saiu (a LeituraShell não monta mais o <aside>).
 */

import * as React from "react"

import type { Obra } from "@/lib/contracts"
import { Sumario } from "@/components/leitura/sumario"
import type { ItemSumario } from "@/components/leitura/leitura-shell"

interface PainelLeituraProps {
  obra: Obra
  itens: readonly ItemSumario[]
  extras?: React.ReactNode
}

export function PainelLeitura({ obra, itens, extras }: PainelLeituraProps) {
  return (
    <div data-slot="painel-sumario" className="flex flex-col gap-6">
      <Sumario itens={itens} obra={obra} titulo="" />
      {extras}
    </div>
  )
}
