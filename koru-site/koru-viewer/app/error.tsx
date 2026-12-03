"use client"

import { useEffect } from "react"
import Link from "next/link"

import { Button } from "@/components/ui/button"
import { EstadoTelaTardio as EstadoTela } from "@/components/nav/estado-tela-tardio"

/*
 * Erro fora do leitor (P4, HEU-02): 1 frase em português e "Tentar de novo".
 * Sem cabeçalho completo: o próprio cabeçalho pode ter sido a causa.
 */
export default function Error({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error(error)
  }, [error])

  return (
    <>
      <div className="site-container flex h-[var(--header-h)] items-center border-b border-ink">
        <Link href="/" className="inline-flex min-h-11 items-center font-display text-marca font-light">
          Korú
          <span className="sr-only"> · início</span>
        </Link>
      </div>
      <main id="conteudo" tabIndex={-1}>
        <EstadoTela
          ilustracao="vazio"
          frase="Esta página não abriu agora."
          apoio="Pode ser a conexão. Tente de novo; se continuar, volte daqui a pouco."
          acao={
            <Button onClick={reset} className="w-full md:w-auto">
              Tentar de novo
            </Button>
          }
        />
      </main>
    </>
  )
}
