"use client"

/*
 * Sumário no mobile (LEI-07): flutuante "Sumário" que abre um sheet da
 * base, com o texto visível atrás do véu. Fechar sem escolher devolve a
 * leitora exatamente à mesma posição (o sheet não rola a página). Escolher
 * uma seção fecha o sheet e põe a seção no topo: 2 toques.
 */

import * as React from "react"
import { ListBulletsIcon } from "@phosphor-icons/react"

import type { Obra } from "@/lib/contracts"
import { FloatingButton } from "@/components/ui/floating-button"
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet"
import { EVENTO_ESCOLHA } from "@/components/leitura/sumario"
import { PainelLeitura } from "@/components/leitura/painel-leitura"
import type { ItemSumario } from "@/components/leitura/leitura-shell"

interface SumarioSheetProps {
  obra: Obra
  itens: readonly ItemSumario[]
  extras?: React.ReactNode
  /** Abre já montado (PERF-03: o sheet é baixado no primeiro toque, ver sumario-tardio). */
  abertoInicial?: boolean
}

export function SumarioSheet({ obra, itens, extras, abertoInicial = false }: SumarioSheetProps) {
  const [aberto, setAberto] = React.useState(abertoInicial)

  React.useEffect(() => {
    const fechar = () => setAberto(false)
    window.addEventListener(EVENTO_ESCOLHA, fechar)
    return () => window.removeEventListener(EVENTO_ESCOLHA, fechar)
  }, [])

  return (
    <Sheet open={aberto} onOpenChange={setAberto}>
      <SheetTrigger asChild>
        <FloatingButton label="Sumário" data-slot="abrir-sumario">
          <ListBulletsIcon aria-hidden="true" />
        </FloatingButton>
      </SheetTrigger>
      <SheetContent side="bottom" rotuloFechar="Fechar o sumário">
        <SheetHeader className="pb-1">
          <SheetTitle className="font-serif text-[1.125rem] leading-[1.1875rem] tracking-[0.22em]">Sumário</SheetTitle>
          <SheetDescription className="sr-only">Seções do texto, áudio e tamanho da letra.</SheetDescription>
        </SheetHeader>
        <div className="px-[18px] pb-2">
          <PainelLeitura obra={obra} itens={itens} extras={extras} variante="sheet" />
        </div>
      </SheetContent>
    </Sheet>
  )
}
