"use client"

/*
 * Termo do glossário marcado no texto (P3, LEI-08).
 * Assinatura congelada: `GlossarioTermo({ termo, children })`.
 * Gerado por lib/glossary-remark.ts na primeira ocorrência de cada termo.
 * Um toque abre o painel (sheet ≤ 40% no mobile, popover no desktop) sem
 * navegar; Esc ou tocar fora fecha e o foco volta ao termo.
 * Termo desconhecido: devolve o texto como está.
 *
 * PERF-03: o painel (Radix Popover/Sheet + floating-ui) fica fora do JS da
 * primeira carga. Até a leitora mostrar intenção (apontar, focar, tocar),
 * o termo é só o botão, com os ARIA que o Radix daria a ele fechado; o
 * download começa na intenção e o clique abre o painel assim que ele chega.
 */

import * as React from "react"

import { getGlossaryEntry } from "@/lib/glossary"
import { CLASSE_TERMO } from "@/components/lore/glossario-classe"
import type { GlossarioPainel as GlossarioPainelTipo } from "@/components/lore/glossario-sheet"

type Painel = typeof GlossarioPainelTipo

let promessa: Promise<Painel> | null = null
const carregar = () =>
  (promessa ??= import("@/components/lore/glossario-sheet").then((m) => m.GlossarioPainel))

interface GlossarioTermoProps {
  /** Termo canônico em lib/glossary.ts (ex.: "Bomi Veh"). */
  termo: string
  children: React.ReactNode
}

export function GlossarioTermo({ termo, children }: GlossarioTermoProps) {
  const [Painel, setPainel] = React.useState<Painel | null>(null)
  const [pedido, setPedido] = React.useState(false)
  const preparar = React.useCallback(() => {
    void carregar().then((p) => setPainel(() => p))
  }, [])

  const entrada = getGlossaryEntry(termo)
  if (!entrada) return <>{children}</>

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
