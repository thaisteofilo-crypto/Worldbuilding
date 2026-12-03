"use client"

/*
 * Sumário da leitura (R6: CTL-01, T7). O gatilho é o botão "Sumário" da
 * caixa de controles (components/leitura/controles-leitura.tsx), o mesmo
 * nos 4 tipos de leitura e nas 2 larguras. Abre um sheet (da base no
 * celular, da direita no desktop) com o sumário e a linha de progresso:
 * escolher uma seção fecha o sheet e põe a seção no topo (2 toques).
 * Radix Dialog: foco preso, Esc fecha e o foco volta ao "Sumário".
 * Fechar sem escolher devolve a leitora à mesma posição (o sheet não rola
 * a página).
 */

import * as React from "react"

import type { Obra } from "@/lib/contracts"
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet"
import { BotaoSumario } from "@/components/leitura/botao-sumario"
import { useDesktop } from "@/components/audio/use-desktop"
import { EVENTO_ESCOLHA } from "@/components/leitura/sumario"
import { PainelLeitura } from "@/components/leitura/painel-leitura"
import type { ItemSumario } from "@/components/leitura/leitura-shell"

interface SumarioSheetProps {
  obra: Obra
  itens: readonly ItemSumario[]
  extras?: React.ReactNode
  /** O botão que abre (recebe os ARIA do gatilho do Radix). Padrão: <BotaoSumario/>. */
  gatilho?: React.ReactElement
  /** Classe do botão padrão (compatibilidade com sumario-tardio.tsx). */
  classeBotao?: string
  /** Abre já montado (stories). */
  abertoInicial?: boolean
}

export function SumarioSheet({ obra, itens, extras, gatilho, classeBotao, abertoInicial = false }: SumarioSheetProps) {
  const [aberto, setAberto] = React.useState(abertoInicial)
  const desktop = useDesktop()

  React.useEffect(() => {
    const fechar = () => setAberto(false)
    window.addEventListener(EVENTO_ESCOLHA, fechar)
    return () => window.removeEventListener(EVENTO_ESCOLHA, fechar)
  }, [])

  return (
    <Sheet open={aberto} onOpenChange={setAberto}>
      <SheetTrigger asChild>{gatilho ?? <BotaoSumario className={classeBotao} />}</SheetTrigger>
      <SheetContent side={desktop ? "right" : "bottom"} rotuloFechar="Fechar o sumário">
        <SheetHeader className="pb-1">
          <SheetTitle className="text-leitura-rotulo">Sumário</SheetTitle>
          <SheetDescription className="sr-only">Seções deste texto e quanto você já leu.</SheetDescription>
        </SheetHeader>
        <div className="px-[18px] pb-2">
          <PainelLeitura obra={obra} itens={itens} extras={extras} />
        </div>
      </SheetContent>
    </Sheet>
  )
}
