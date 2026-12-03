"use client"

/*
 * Velocidade num botão cíclico (AUD-02): 0,75 · 1 · 1,25 · 1,5 · 2×.
 * Um toque, sem menu. A mudança feita aqui é anunciada (aria-live polite);
 * o relógio do player nunca é. É o Button segmentado compacto (UI-02).
 */

import * as React from "react"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { VELOCIDADES, ciclarVelocidade, useAudio } from "@/components/audio/audio-store"

function rotuloVelocidade(v: number): string {
  return `${String(v).replace(".", ",")}×`
}

export function Velocidade({ className }: { className?: string }) {
  const { velocidade } = useAudio()
  const [anuncio, setAnuncio] = React.useState("")
  return (
    <>
      <Button
        variant="segmentado"
        size="compacto"
        onClick={() => {
          ciclarVelocidade()
          // O store já mudou de forma síncrona: anuncia o valor novo.
          setAnuncio(`Velocidade ${rotuloVelocidade(proxima(velocidade))}`)
        }}
        onBlur={() => setAnuncio("")}
        aria-label={`Velocidade ${rotuloVelocidade(velocidade)}`}
        className={cn("min-w-14 px-3 tabular-nums", className)}
      >
        {rotuloVelocidade(velocidade)}
      </Button>
      <span className="sr-only" aria-live="polite">
        {anuncio}
      </span>
    </>
  )
}

function proxima(v: number): number {
  const i = (VELOCIDADES as readonly number[]).indexOf(v)
  return VELOCIDADES[(i + 1) % VELOCIDADES.length]
}
