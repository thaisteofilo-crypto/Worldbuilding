"use client"

import * as React from "react"

import { cn } from "@/lib/utils"
import { buttonVariants } from "@/components/ui/button"

/*
 * Seletor segmentado (3º tipo de botão, IDV-04). Padrão radiogroup da WAI-ARIA:
 * Tab entra no item marcado; ← → (e ↑ ↓) mudam a opção só com o foco aqui
 * dentro (A11Y-04). Usado em "Hoje / 7 dias / 30 dias", filtros e afins.
 */

export interface OpcaoSegmentada<V extends string = string> {
  value: V
  label: string
}

export interface SegmentedProps<V extends string = string> {
  /** Nome acessível do grupo (obrigatório). */
  label: string
  options: readonly OpcaoSegmentada<V>[]
  value: V
  onValueChange: (value: V) => void
  className?: string
  /** Mostra o rótulo do grupo visualmente (padrão: só para leitor de tela). */
  mostrarRotulo?: boolean
}

export function Segmented<V extends string = string>({
  label,
  options,
  value,
  onValueChange,
  className,
  mostrarRotulo = false,
}: SegmentedProps<V>) {
  const id = React.useId()
  const refs = React.useRef<(HTMLButtonElement | null)[]>([])

  function mover(delta: number) {
    const atual = options.findIndex((o) => o.value === value)
    const proximo = (atual + delta + options.length) % options.length
    onValueChange(options[proximo].value)
    refs.current[proximo]?.focus()
  }

  function onKeyDown(e: React.KeyboardEvent<HTMLDivElement>) {
    if (e.key === "ArrowRight" || e.key === "ArrowDown") {
      e.preventDefault()
      mover(1)
    } else if (e.key === "ArrowLeft" || e.key === "ArrowUp") {
      e.preventDefault()
      mover(-1)
    }
  }

  return (
    <div className={cn("inline-flex flex-col gap-1.5", className)}>
      <span id={`${id}-rotulo`} className={mostrarRotulo ? "text-ui font-bold" : "sr-only"}>
        {label}
      </span>
      <div
        role="radiogroup"
        aria-labelledby={`${id}-rotulo`}
        className="inline-flex flex-wrap gap-2"
        onKeyDown={onKeyDown}
      >
        {options.map((opcao, i) => {
          const marcado = opcao.value === value
          return (
            <button
              key={opcao.value}
              ref={(el) => {
                refs.current[i] = el
              }}
              type="button"
              role="radio"
              aria-checked={marcado}
              tabIndex={marcado ? 0 : -1}
              onClick={() => onValueChange(opcao.value)}
              className={buttonVariants({ variant: "segmentado", size: "compacto" })}
            >
              {opcao.label}
            </button>
          )
        })}
      </div>
    </div>
  )
}
