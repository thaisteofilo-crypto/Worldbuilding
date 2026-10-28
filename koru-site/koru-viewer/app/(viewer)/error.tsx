"use client"

import { useEffect } from "react"

import { Button } from "@/components/ui/button"
import { EstadoTelaTardio as EstadoTela } from "@/components/nav/estado-tela-tardio"

/*
 * Erro dentro do leitor (P4, HEU-02). O cabeçalho e o rodapé do layout
 * continuam no lugar; aqui só a frase e "Tentar de novo".
 */
export default function ViewerError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error(error)
  }, [error])

  return (
    <EstadoTela
      ilustracao="vazio"
      frase="Este texto não abriu agora."
      acao={
        <Button onClick={reset} className="w-full md:w-auto">
          Tentar de novo
        </Button>
      }
    />
  )
}
