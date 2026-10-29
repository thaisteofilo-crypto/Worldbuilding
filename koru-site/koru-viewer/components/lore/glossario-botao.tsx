"use client"

/*
 * Botão do termo do glossário (P3, LEI-08). Quem resolve o termo é o
 * servidor (glossario-termo.tsx): a entrada chega pronta por props e a
 * lista inteira do glossário fica fora do JS do leitor (PERF-03).
 * Um toque abre o painel (sheet ≤ 40% no mobile, popover no desktop) sem
 * navegar; Esc ou tocar fora fecha e o foco volta ao termo.
 *
 * PERF-03: o painel (Radix Popover/Sheet + floating-ui) fica fora do JS da
 * primeira carga. Até a leitora mostrar intenção (apontar, focar, tocar),
 * o termo é só o botão, com os ARIA que o Radix daria a ele fechado; o
 * download começa na intenção e o clique abre o painel assim que ele chega.
 */

import * as React from "react"

import type { GlossaryEntry } from "@/lib/glossary"
import { CLASSE_TERMO } from "@/components/lore/glossario-classe"
import type { GlossarioPainel as GlossarioPainelTipo } from "@/components/lore/glossario-sheet"

type Painel = typeof GlossarioPainelTipo

let promessa: Promise<Painel> | null = null
const carregar = () =>
  (promessa ??= import("@/components/lore/glossario-sheet").then((m) => m.GlossarioPainel))

export function GlossarioBotao({ entrada, children }: { entrada: GlossaryEntry; children: React.ReactNode }) {
  const [Painel, setPainel] = React.useState<Painel | null>(null)
  const [pedido, setPedido] = React.useState(false)
  const preparar = React.useCallback(() => {
    void carregar().then((p) => setPainel(() => p))
  }, [])

  if (Painel && pedido) {
    return (
      <Painel
        entrada={entrada}
        abertoInicial
        gatilho={
          <button type="button" data-glossario-termo={entrada.term} className={CLASSE_TERMO}>
            {children}
          </button>
        }
      />
    )
  }

  return (
    <button
      type="button"
      data-glossario-termo={entrada.term}
      className={CLASSE_TERMO}
      aria-haspopup="dialog"
      aria-expanded={false}
      onPointerEnter={preparar}
      onFocus={preparar}
      onTouchStart={preparar}
      onClick={() => {
        preparar()
        setPedido(true)
      }}
    >
      {children}
    </button>
  )
}
