"use client"

/*
 * Campo de busca de /mundo baixado sob demanda (PERF-03). Até o módulo
 * chegar, o mesmo campo (rótulo, combobox e listbox vazia) existe sem
 * lógica; o BuscaCampo entra no lugar quando a leitora mostra intenção
 * (apontar, focar, tocar) ou quando o navegador fica ocioso, no máximo 2 s
 * depois da hidratação. O que já foi digitado e o foco passam adiante.
 * A lupa vem desenhada do servidor (`icone`), fora do JS da página.
 */

import * as React from "react"

import type { BuscaCampo as BuscaCampoTipo } from "@/components/busca/busca-campo"
import { Input } from "@/components/ui/input"

type Campo = typeof BuscaCampoTipo

let promessa: Promise<Campo> | null = null
const carregar = () => (promessa ??= import("@/components/busca/busca-campo").then((m) => m.BuscaCampo))

export function BuscaTardia({
  rotulo,
  icone,
  compacto = false,
}: {
  rotulo: string
  icone: React.ReactNode
  /** Rótulo só para leitor de tela e placeholder; ver BuscaCampo. */
  compacto?: boolean
}) {
  const [Campo, setCampo] = React.useState<{ c: Campo; valor: string; foco: boolean } | null>(null)
  const campoRef = React.useRef<HTMLInputElement>(null)
  const pedido = React.useRef(false)
  const base = React.useId().replace(/:/g, "")

  const ligar = React.useCallback(() => {
    if (pedido.current) return
    pedido.current = true
    void carregar().then((c) => {
      const el = campoRef.current
      setCampo({ c, valor: el?.value ?? "", foco: el !== null && document.activeElement === el })
    })
  }, [])

  React.useEffect(() => {
    if (typeof window.requestIdleCallback === "function") {
      const id = window.requestIdleCallback(ligar, { timeout: 2000 })
      return () => window.cancelIdleCallback(id)
    }
    const t = window.setTimeout(ligar, 1)
    return () => window.clearTimeout(t)
  }, [ligar])

  if (Campo) return <Campo.c rotulo={rotulo} inicial={Campo.valor} autoFocus={Campo.foco} compacto={compacto} />

  // Mesma marcação e classes do BuscaCampo em repouso (sem resultados).
  return (
    <div data-slot="busca-campo" className={`w-full scroll-mt-[calc(var(--header-h)+12px)]${compacto ? " relative" : ""}`}>
      <label htmlFor={`${base}-campo`} className={compacto ? "sr-only" : "mb-2 block text-leitura-rotulo font-bold uppercase"}>
        {rotulo}
      </label>
      <div className="relative" onPointerEnter={ligar} onTouchStart={ligar}>
        <span aria-hidden="true" className="pointer-events-none absolute left-3.5 top-1/2 flex -translate-y-1/2 text-ink">
          {icone}
        </span>
        <Input
          ref={campoRef}
          id={`${base}-campo`}
          type="search"
          role="combobox"
          aria-expanded={false}
          aria-controls={`${base}-lista`}
          aria-autocomplete="list"
          autoComplete="off"
          autoCorrect="off"
          autoCapitalize="none"
          spellCheck={false}
          enterKeyHint="search"
          placeholder={compacto ? rotulo : undefined}
          onFocus={ligar}
          className="rounded-full pl-11 pr-12 [&::-webkit-search-cancel-button]:appearance-none"
        />
      </div>
      <p role="status" aria-live="polite" className="sr-only" />
      <div id={`${base}-lista`} role="listbox" aria-label="Resultados da busca" hidden />
    </div>
  )
}
