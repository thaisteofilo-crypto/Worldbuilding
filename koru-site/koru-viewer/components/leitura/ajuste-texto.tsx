"use client"

/*
 * A−/A+ (LEI-05): 5 passos, guardados no aparelho, dentro do painel do
 * sumário (2 toques no mobile: abrir o sumário e ajustar). Muda só a
 * variável --escala da coluna de leitura; a largura em `em` acompanha.
 */

import * as React from "react"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"

const ESCALAS = [0.9, 1, 1.1, 1.2, 1.35] as const
const PADRAO = 1
const CHAVE = "koru:texto"

let indice: number = PADRAO
const ouvintes = new Set<() => void>()

function aplicar() {
  const corpo = document.querySelector<HTMLElement>('[data-slot="leitura-corpo"]')
  corpo?.style.setProperty("--escala", String(ESCALAS[indice]))
}

function definir(i: number) {
  indice = Math.max(0, Math.min(ESCALAS.length - 1, i))
  try {
    window.localStorage.setItem(CHAVE, String(indice))
  } catch {
    // sem armazenamento
  }
  aplicar()
  ouvintes.forEach((f) => f())
}

/** Aplica a escala salva ao texto recém-montado (chamado pela CromoLeitura). */
export function aplicarEscalaSalva() {
  try {
    const bruto = window.localStorage.getItem(CHAVE)
    const salvo = bruto === null ? NaN : Number(bruto)
    if (Number.isInteger(salvo) && salvo >= 0 && salvo < ESCALAS.length) indice = salvo
  } catch {
    // sem armazenamento
  }
  aplicar()
  ouvintes.forEach((f) => f())
}

function useIndice() {
  return React.useSyncExternalStore(
    (f) => {
      ouvintes.add(f)
      return () => {
        ouvintes.delete(f)
      }
    },
    () => indice,
    () => PADRAO
  )
}

export function AjusteTexto({ className }: { className?: string }) {
  const i = useIndice()
  return (
    <div role="group" aria-label="Tamanho do texto" className={cn("flex items-center gap-2", className)}>
      <Button
        variant="segmentado"
        size="compacto"
        className="min-w-12"
        onClick={() => definir(i - 1)}
        disabled={i === 0}
      >
        A−<span className="sr-only"> diminuir o texto</span>
      </Button>
      <Button
        variant="segmentado"
        size="compacto"
        className="min-w-12"
        onClick={() => definir(i + 1)}
        disabled={i === ESCALAS.length - 1}
      >
        A+<span className="sr-only"> aumentar o texto</span>
      </Button>
    </div>
  )
}
