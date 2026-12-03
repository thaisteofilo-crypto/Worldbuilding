"use client"

import Link from "next/link"
import { ArrowSquareOutIcon } from "@phosphor-icons/react"

import { Button } from "@/components/ui/button"

/*
 * Site → Textos do site: a ação principal da aba, conferir as frases no
 * lugar, como a leitora vê (abre a página inicial em outra aba).
 * É um componente cliente de propósito: numa página de servidor, o Slot do
 * Button recebia o <Link> como referência preguiçosa e renderizava vazio no
 * SSR, gerando erro de hidratação. Aqui o Link já é o componente real.
 */
export function VerPaginaInicial() {
  return (
    <Button asChild>
      <Link href="/" target="_blank" rel="noopener" prefetch={false}>
        Ver a página inicial
        <ArrowSquareOutIcon aria-hidden="true" />
      </Link>
    </Button>
  )
}
