"use client"

/*
 * Sumário baixado sob demanda (PERF-03). O sheet (Radix Dialog + painel de
 * leitura) fica fora do JS da primeira carga: até a leitora mostrar intenção
 * (apontar, focar, tocar), só o flutuante existe, com os ARIA que o Radix
 * daria a ele fechado. O clique abre o sheet assim que o módulo chega.
 */

import * as React from "react"
import { BotaoSumario } from "@/components/leitura/botao-sumario"
import type { SumarioSheet as SumarioSheetTipo } from "@/components/leitura/sumario-sheet"

type Sumario = typeof SumarioSheetTipo

let promessa: Promise<Sumario> | null = null
const carregar = () =>
  (promessa ??= import("@/components/leitura/sumario-sheet").then((m) => m.SumarioSheet))

export function SumarioTardio(props: Omit<React.ComponentProps<Sumario>, "abertoInicial">) {
  const [Sumario, setSumario] = React.useState<Sumario | null>(null)
  const [pedido, setPedido] = React.useState(false)
  const preparar = React.useCallback(() => {
    void carregar().then((s) => setSumario(() => s))
  }, [])

  if (Sumario && pedido) return <Sumario {...props} abertoInicial />

  return (
    <BotaoSumario
      obra={props.obra}
      className={props.classeBotao}
      aria-haspopup="dialog"
      aria-expanded={false}
      onPointerEnter={preparar}
      onFocus={preparar}
      onTouchStart={preparar}
      onClick={() => {
        preparar()
        setPedido(true)
      }}
    />
  )
}
