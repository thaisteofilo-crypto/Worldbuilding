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
import { ouvirDaqui, tocar, useAudio } from "@/components/audio/audio-store"

let focoPendente = false

/** Lido uma vez pelo PlayerSumario ao montar. */
export function consumirFocoPendente(): boolean {
  const v = focoPendente
  focoPendente = false
  return v
}

export function PlayerInicio() {
  const { pagina } = useAudio()
  if (!pagina) return null
  const temMapa = Boolean(pagina.faixa.mapa?.length)
  return (
    <div data-slot="player" className="flex flex-wrap items-center gap-2.5">
      <Button
        variant="secundaria"
        size="compacto"
        onClick={(e) => {
          focoPendente = e.currentTarget === document.activeElement
          tocar(pagina)
        }}
        aria-label={`Ouvir ${pagina.obra.titulo}`}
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
            else tocar(pagina)
          }}
        >
          Ouvir daqui
        </Button>
      )}
    </div>
  )
}
