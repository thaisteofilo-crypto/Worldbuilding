"use client"

import * as React from "react"
import { Progress as ProgressPrimitive } from "radix-ui"

import { cn } from "@/lib/utils"

/*
 * Barra de progresso (envio, leitura de um conto). Estrutura do Progress do
 * @overlens/legacy-components (Radix Root + Indicator por translateX);
 * trocados: trilho areia com fio de tinta e preenchimento de tinta, em
 * pílula. O avanço é a posição do preenchimento, nunca só a cor (A11Y-07).
 * O Radix põe role="progressbar" e aria-valuenow: quem chama dá o nome
 * (aria-label). Movimento: 200ms ease-out; sob reduced-motion troca direto.
 */
function Progress({
  className,
  value,
  ...props
}: React.ComponentProps<typeof ProgressPrimitive.Root>) {
  return (
    <ProgressPrimitive.Root
      data-slot="progress"
      value={value}
      className={cn(
        "relative h-3 w-full overflow-hidden rounded-full border border-ink bg-mist-100",
        className
      )}
      {...props}
    >
      <ProgressPrimitive.Indicator
        data-slot="progress-indicator"
        className="h-full w-full flex-1 bg-ink transition-[transform] duration-base ease-out motion-reduce:transition-none"
        style={{ transform: `translateX(-${100 - (value || 0)}%)` }}
      />
    </ProgressPrimitive.Root>
  )
}

export { Progress }
