"use client"

/*
 * Flutuante "Ouvir" (AUD-01, mobile): 1 toque começa a reprodução.
 * Só existe quando a página oferece uma faixa publicada; quando essa faixa
 * já está carregada, o mini-player ocupa o lugar dele.
 */

import { HeadphonesIcon } from "@phosphor-icons/react"

import { FloatingButton } from "@/components/ui/floating-button"
import { tocarPagina, useAudio, type OfertaAudio } from "@/components/audio/audio-store"
import { pedirFocoPlayer } from "@/components/audio/player-inicio"

/** `oferta`: a faixa da página já no SSR (IDV-06: sem salto quando a store hidrata). */
export function OuvirBotao({ oferta = null }: { oferta?: OfertaAudio | null } = {}) {
  const loja = useAudio()
  const { atual, estado } = loja
  const pagina = loja.pagina ?? oferta
  if (!pagina) return null
  if (atual?.faixa.id === pagina.faixa.id && estado !== "parado") return null
  return (
    <FloatingButton label={`Ouvir ${pagina.obra.titulo}`} data-slot="ouvir" onClick={(e) => {
        // Teclado: o botão some e o foco segue para o Pausar do mini-player (AUD-02).
        pedirFocoPlayer(e.currentTarget === document.activeElement)
        tocarPagina(pagina)
      }}>
      {/* Óptico: o arco do fone pesa em cima; 1px abaixo centra a tinta no círculo. */}
      <HeadphonesIcon aria-hidden="true" className="translate-y-px" />
    </FloatingButton>
  )
}
