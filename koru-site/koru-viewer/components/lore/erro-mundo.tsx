"use client"

/*
 * Erro de uma tela do Mundo (HEU-02): uma frase em português e "Tentar de novo".
 * Usado pelos error.tsx de bíblia, personagens, galeria e perguntas.
 */

import { useEffect } from "react"

import { Button } from "@/components/ui/button"

export interface ErroMundoProps {
  error: Error & { digest?: string }
  reset: () => void
  /** Frase curta do que falhou. */
  frase: string
}

export function ErroMundo({ error, reset, frase }: ErroMundoProps) {
  useEffect(() => {
    console.error(error)
  }, [error])
  return (
    <div role="alert" className="site-container flex min-h-[60svh] flex-col items-center justify-center gap-6 py-20 text-center">
      <p className="max-w-[32ch] font-serif text-obra">{frase}</p>
      <Button onClick={() => reset()}>Tentar de novo</Button>
    </div>
  )
}
