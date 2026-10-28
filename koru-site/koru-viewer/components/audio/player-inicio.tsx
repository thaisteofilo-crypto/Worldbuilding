"use client"

/*
 * "Ouvir" e "Ouvir daqui" antes do primeiro toque (AUD-01).
 * Fica no first-load; o PlayerSumario completo só é baixado depois do
 * primeiro "Ouvir" (import dinâmico no painel). O foco pedido aqui segue
 * para o play/pausa quando o player completo montar.
 */

import { HeadphonesIcon } from "@phosphor-icons/react"

import { Button } from "@/components/ui/button"
import { paragrafoVisivel } from "@/lib/reading/observador-paragrafos"
import { ouvirDaqui, tocarPagina, useAudio, type OfertaAudio } from "@/components/audio/audio-store"

let focoPendente = false

/** Pedido de foco para o play/pausa de quem montar primeiro (painel ou mini-player). */
export function pedirFocoPlayer(pedido: boolean) {
  focoPendente = pedido
}

/** Lido uma vez pelo PlayerSumario ou pelo MiniPlayer ao montar. */
export function consumirFocoPendente(): boolean {
  const v = focoPendente
  focoPendente = false
  return v
}

/** `oferta`: a faixa da página já no SSR (IDV-06: sem salto quando a store hidrata). */
export function PlayerInicio({ oferta = null }: { oferta?: OfertaAudio | null } = {}) {
  const loja = useAudio()
  const { atual, estado } = loja
  const pagina = loja.pagina ?? oferta
  if (!pagina) return null
  // HEU-01: ocupado já no toque, enquanto o player completo ainda baixa.
  const carregando = estado === "carregando" && atual?.faixa.id === pagina.faixa.id
  const temMapa = Boolean(pagina.faixa.mapa?.length)
  return (
    <div data-slot="player" className="flex flex-wrap items-center gap-2.5">
      <Button
        variant="secundaria"
        size="compacto"
        onClick={(e) => {
          focoPendente = e.currentTarget === document.activeElement
          tocarPagina(pagina)
        }}
        aria-label={`Ouvir ${pagina.obra.titulo}`}
        carregando={carregando}
      >
        <HeadphonesIcon aria-hidden="true" />
        Ouvir
      </Button>
      {temMapa && (
        <Button
          variant="secundaria"
          size="compacto"
          onClick={() => {
            const p = paragrafoVisivel()
            if (p) ouvirDaqui(p)
            else tocarPagina(pagina)
          }}
        >
          Ouvir daqui
        </Button>
      )}
    </div>
  )
}
