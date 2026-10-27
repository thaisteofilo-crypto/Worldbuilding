"use client"

/*
 * Velocidade num botão cíclico (AUD-02): 0,75 · 1 · 1,25 · 1,5 · 2×.
 * Um toque, sem menu. A mudança feita aqui é anunciada (aria-live polite);
 * o relógio do player nunca é.
 */

import * as React from "react"

import { cn } from "@/lib/utils"
import { VELOCIDADES, ciclarVelocidade, useAudio } from "@/components/audio/audio-store"

export function rotuloVelocidade(v: number): string {
  return `${String(v).replace(".", ",")}×`
}

export function Velocidade({ className }: { className?: string }) {
  const { velocidade } = useAudio()
  const [anuncio, setAnuncio] = React.useState("")
  return (
    <>
      <button
        type="button"
        onClick={() => {
          ciclarVelocidade()
          // O store já mudou de forma síncrona: anuncia o valor novo.
          setAnuncio(`Velocidade ${rotuloVelocidade(proxima(velocidade))}`)
        }}
        onBlur={() => setAnuncio("")}
        aria-label={`Velocidade ${rotuloVelocidade(velocidade)}`}
        className={cn(
          "inline-flex h-11 min-w-14 items-center justify-center rounded-full border border-ink bg-mist-100 px-3 font-sans text-ui font-medium tabular-nums hover:bg-mist-200",
          className
        )}
      >
        {rotuloVelocidade(velocidade)}
      </button>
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
