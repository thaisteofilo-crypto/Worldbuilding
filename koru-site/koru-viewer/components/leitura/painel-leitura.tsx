"use client"

/*
 * Conteúdo do painel de leitura, o mesmo no desktop (painel sage fixo ao
 * lado do texto) e no mobile (sheet do botão "Sumário"):
 * player (só com áudio publicado) → sumário com a linha de progresso →
 * A−/A+ e "Topo" → extras (ex.: "Neste conto", da P3).
 * Tudo o que não é texto mora aqui (LEI-05): fora do painel, a leitura
 * tem só o cabeçalho compacto e os 2 flutuantes.
 */

import * as React from "react"
import dynamic from "next/dynamic"

import type { Obra } from "@/lib/contracts"
import { useAudio } from "@/components/audio/audio-store"
import { AjusteTexto } from "@/components/leitura/ajuste-texto"
import { EVENTO_ESCOLHA, Sumario, irPara } from "@/components/leitura/sumario"
import type { ItemSumario } from "@/components/leitura/leitura-shell"

// O player chega por import dinâmico (AUD-01: fora do first-load JS).
const PlayerSumario = dynamic(
  () => import("@/components/audio/player-sumario").then((m) => m.PlayerSumario),
  { ssr: false, loading: () => <div className="h-11" /> }
)

export interface PainelLeituraProps {
  obra: Obra
  itens: readonly ItemSumario[]
  extras?: React.ReactNode
  /** "lateral" (desktop, com título) ou "sheet" (mobile, o sheet já tem título). */
  variante: "lateral" | "sheet"
}

export function PainelLeitura({ obra, itens, extras, variante }: PainelLeituraProps) {
  const { pagina } = useAudio()
  const fecharSheet = () => window.dispatchEvent(new CustomEvent(EVENTO_ESCOLHA))
  return (
    <div className="flex flex-col gap-5">
      {pagina && (
        <div className="pb-1">
          <PlayerSumario variante="painel" aoIrAoTexto={variante === "sheet" ? fecharSheet : undefined} />
        </div>
      )}
      <Sumario itens={itens} obra={obra} titulo={variante === "sheet" ? "" : "Sumário"} />
      <div className="flex items-center gap-2 border-t border-mist-200 pt-3">
        <AjusteTexto />
        <button
          type="button"
          onClick={() => {
            irPara(() => window.scrollTo({ top: 0 }))
          }}
          className="ml-auto inline-flex min-h-11 items-center px-1 font-sans text-ui underline underline-offset-4"
        >
          Topo
        </button>
      </div>
      {extras}
    </div>
  )
}
