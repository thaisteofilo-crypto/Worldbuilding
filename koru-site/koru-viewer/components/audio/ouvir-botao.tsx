"use client"

/*
 * Flutuante "Ouvir" (AUD-01, mobile): 1 toque começa a reprodução.
 * Só existe quando a página oferece uma faixa publicada; quando essa faixa
 * já está carregada, o mini-player ocupa o lugar dele.
 */

import { Headphones } from "lucide-react"

import { FloatingButton } from "@/components/ui/floating-button"
import { tocar, useAudio } from "@/components/audio/audio-store"

export function OuvirBotao() {
  const { pagina, atual, estado } = useAudio()
  if (!pagina) return null
  if (atual?.faixa.id === pagina.faixa.id && estado !== "parado") return null
  return (
    <FloatingButton label={`Ouvir ${pagina.obra.titulo}`} data-slot="ouvir" onClick={() => tocar(pagina)}>
      <Headphones aria-hidden="true" />
    </FloatingButton>
  )
}
