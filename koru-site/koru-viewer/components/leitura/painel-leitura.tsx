"use client"

/*
 * Conteúdo do painel de leitura, o mesmo no desktop (painel sage fixo ao
 * lado do texto) e no mobile (sheet do botão "Sumário"):
 * player (só com áudio publicado) → sumário com a linha de progresso →
 * A−/A+ e "Topo" → "Conversar sobre este texto" → extras (ex.: "Neste conto").
 * Tudo o que não é texto mora aqui (LEI-05): fora do painel, a leitura
 * tem só o cabeçalho compacto e os 2 flutuantes.
 */

import * as React from "react"
import dynamic from "next/dynamic"

import type { Obra } from "@/lib/contracts"
import { useAudio, type OfertaAudio } from "@/components/audio/audio-store"
import { PlayerInicio } from "@/components/audio/player-inicio"
import { AjusteTexto } from "@/components/leitura/ajuste-texto"
import { EVENTO_ESCOLHA, Sumario, irPara } from "@/components/leitura/sumario"
import type { ItemSumario } from "@/components/leitura/leitura-shell"
// "Conversar sobre este texto" mora no painel (LEI-05: nenhum chat
// flutuante); o código do chat (Sheet do Radix) só baixa na intenção.
import { ChatTardio as ChatLeitura } from "@/components/chat/chat-tardio"


// O player completo chega por import dinâmico só depois do primeiro
// "Ouvir" (AUD-01: fora do first-load JS); antes, o PlayerInicio leve.
const PlayerSumario = dynamic(
  () => import("@/components/audio/player-sumario").then((m) => m.PlayerSumario),
  {
    ssr: false,
    // HEU-01: ocupado já no toque, enquanto o chunk do player baixa.
    loading: () => (
      <div className="h-11" role="status" aria-busy="true">
        <span className="sr-only">Carregando o áudio</span>
      </div>
    ),
  }
)

interface PainelLeituraProps {
  obra: Obra
  itens: readonly ItemSumario[]
  extras?: React.ReactNode
  /** "lateral" (desktop, com título) ou "sheet" (mobile, o sheet já tem título). */
  variante: "lateral" | "sheet"
  /** Faixa da página já no SSR (IDV-06: o player não entra depois e não empurra o sumário). */
  oferta?: OfertaAudio | null
}

export function PainelLeitura({ obra, itens, extras, variante, oferta = null }: PainelLeituraProps) {
  const loja = useAudio()
  const { atual, estado } = loja
  const pagina = loja.pagina ?? oferta
  const carregada = Boolean(pagina && atual?.faixa.id === pagina.faixa.id && estado !== "parado")
  const fecharSheet = () => window.dispatchEvent(new CustomEvent(EVENTO_ESCOLHA))
  // Mobile: o mini-player na leitura só tem play/pausa e Sumário (LEI-05).
  // Se toca a faixa de outro texto, o player dela abre o sheet.
  const outraTocando = variante === "sheet" && Boolean(atual) && estado !== "parado" && !carregada
  return (
    <div className="flex flex-col gap-5">
      {outraTocando && (
        <div className="pb-1">
          <PlayerSumario variante="sheet" aoIrAoTexto={fecharSheet} />
        </div>
      )}
      {pagina && (
        <div className="pb-1">
          {carregada ? (
            <PlayerSumario variante="painel" aoIrAoTexto={variante === "sheet" ? fecharSheet : undefined} />
          ) : (
            <PlayerInicio oferta={oferta} />
          )}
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
      <ChatLeitura slug={obra.slug} titulo={obra.titulo} secao={obra.tipo} />
      {extras}
    </div>
  )
}
