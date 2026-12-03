"use client"

import * as React from "react"
import { RadioGroup as RadioGroupPrimitive } from "radix-ui"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"

/*
 * Grupo de rádios sobre Radix (setas movem a escolha, Tab entra no marcado).
 * Estrutura do legacy (base/radio-group.tsx): RadioGroup, RadioGroupItem
 * (size default|sm|lg), radioItemVariants. Trocas: círculo de fio de tinta
 * com bolinha ink; marcado ganha fundo mist-200 + fio interno (shadow-marcado,
 * como o segmentado). O círculo visual é de 24px dentro de um alvo de 44px
 * (before: estende a área de toque sem mexer no layout). Sem anel de foco:
 * contorno da base (A11Y-03). Desabilitado: borda tracejada, sem opacidade.
 */
const radioItemVariants = cva(
  [
    "peer relative aspect-square shrink-0 cursor-pointer rounded-full border border-ink bg-paper",
    "transition-[background-color,box-shadow] duration-fast ease-suave",
    // Área de toque de 44px mínimo, centrada no círculo.
    "before:absolute before:left-1/2 before:top-1/2 before:size-11 before:-translate-x-1/2 before:-translate-y-1/2 before:content-['']",
    "hover:bg-mist-50 data-[state=checked]:bg-mist-200 data-[state=checked]:shadow-marcado",
    "aria-invalid:border-destaque aria-invalid:shadow-erro",
    "disabled:cursor-not-allowed disabled:border-dashed disabled:bg-mist-100",
  ].join(" "),
  {
    variants: {
      size: {
        default: "size-6",
        sm: "size-5",
        lg: "size-8",
      },
    },
    defaultVariants: { size: "default" },
  }
)

const dotSizeMap: Record<string, string> = {
  default: "size-3",
  sm: "size-2.5",
  lg: "size-4",
}

function RadioGroup({ className, ...props }: React.ComponentProps<typeof RadioGroupPrimitive.Root>) {
  return <RadioGroupPrimitive.Root data-slot="radio-group" className={cn("grid gap-3", className)} {...props} />
}

function RadioGroupItem({
  className,
  size = "default",
  ...props
}: React.ComponentProps<typeof RadioGroupPrimitive.Item> & VariantProps<typeof radioItemVariants>) {
  return (
    <RadioGroupPrimitive.Item
      data-slot="radio-group-item"
      className={cn(radioItemVariants({ size }), className)}
      {...props}
    >
      <RadioGroupPrimitive.Indicator data-slot="radio-group-indicator" className="flex items-center justify-center">
        <span className={cn("rounded-full bg-ink", dotSizeMap[size ?? "default"])} />
      </RadioGroupPrimitive.Indicator>
    </RadioGroupPrimitive.Item>
  )
}

export { RadioGroup, RadioGroupItem, radioItemVariants }
