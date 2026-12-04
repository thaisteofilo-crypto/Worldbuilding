"use client"

import * as React from "react"
import { Toggle as TogglePrimitive } from "radix-ui"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"

/*
 * Botão de duas posições (aria-pressed) sobre Radix. Estrutura do legacy
 * (base/toggle.tsx): Toggle (size default|sm|lg, `outlined`) + toggleVariants.
 * Trocas: pílula; ligado = bg-mist-200 + shadow-marcado (o mesmo do botão
 * segmentado); `outlined` põe o fio de tinta e fundo areia. Todos os tamanhos
 * têm ≥ 44px de alvo. Sem anel de foco (contorno da base, A11Y-03).
 * Desabilitado: borda tracejada, sem opacidade (IDV-03).
 */
const toggleVariants = cva(
  [
    "press centro-otico inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-full border border-transparent bg-transparent font-sans text-ui font-medium text-ink",
    "transition-[background-color,box-shadow,border-color] duration-fast ease-suave",
    "hover:bg-mist-50 data-[state=on]:bg-mist-200 data-[state=on]:shadow-marcado",
    "aria-invalid:border-destaque aria-invalid:shadow-erro",
    "disabled:cursor-not-allowed disabled:border-dashed disabled:border-ink disabled:hover:bg-transparent",
    "[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-5",
  ].join(" "),
  {
    variants: {
      size: {
        default: "h-11 min-w-11 px-4",
        sm: "h-11 min-w-11 px-3",
        lg: "h-12 min-w-12 px-5",
      },
    },
    defaultVariants: { size: "default" },
  }
)

function Toggle({
  className,
  outlined = false,
  size,
  ...props
}: React.ComponentProps<typeof TogglePrimitive.Root> & VariantProps<typeof toggleVariants> & { outlined?: boolean }) {
  return (
    <TogglePrimitive.Root
      data-slot="toggle"
      data-variant={outlined ? "outline" : "default"}
      className={cn(
        toggleVariants({ size }),
        outlined && "border-ink bg-mist-100 hover:bg-mist-200 disabled:hover:bg-mist-100",
        className
      )}
      {...props}
    />
  )
}

export { Toggle, toggleVariants }
