import * as React from "react"

import { cn } from "@/lib/utils"

/*
 * Tecla de atalho em linha ("Alt", "T"). Estrutura do Kbd/KbdGroup do
 * @overlens/legacy-components (data-slot, variante dentro de tooltip,
 * svg de 12px); trocados: cores (areia, fio suave, tinta), Inter no lugar
 * do mono em caixa-alta e raio de 6px. Não é controle: 24px, fora da regra
 * de 44px; o atalho que a tecla descreve é que precisa de alvo próprio.
 */
function Kbd({ className, ...props }: React.ComponentProps<"kbd">) {
  return (
    <kbd
      data-slot="kbd"
      className={cn(
        "pointer-events-none inline-flex h-6 w-fit min-w-6 select-none items-center justify-center gap-1 rounded-sm border border-mist-200 bg-mist-100 px-1.5 font-sans text-caption font-medium text-ink",
        "[&_svg:not([class*='size-'])]:size-3",
        "[[data-slot=tooltip-content]_&]:border-paper/30 [[data-slot=tooltip-content]_&]:bg-paper/20 [[data-slot=tooltip-content]_&]:text-paper",
        className
      )}
      {...props}
    />
  )
}

/** Agrupa várias teclas de um mesmo atalho (Alt + T). */
function KbdGroup({ className, ...props }: React.ComponentProps<"kbd">) {
  return <kbd data-slot="kbd-group" className={cn("inline-flex items-center gap-1", className)} {...props} />
}

export { Kbd, KbdGroup }
