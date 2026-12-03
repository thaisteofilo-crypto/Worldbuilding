"use client"

import * as React from "react"
import { ToggleGroup as ToggleGroupPrimitive } from "radix-ui"
import { type VariantProps } from "class-variance-authority"

import { toggleVariants } from "@/components/ui/toggle"
import { cn } from "@/lib/utils"

/*
 * Grupo de botões de alternância (um ou vários) sobre Radix. Estrutura do
 * legacy (base/toggle-group.tsx): ToggleGroup (`outlined`, `size`, `spacing`)
 * + ToggleGroupItem herdando variante e tamanho por contexto. Trocas: itens
 * em pílula, marcado = bg-mist-200 + shadow-marcado (como segmented.tsx);
 * com `outlined` cada item leva o fio de tinta e fundo areia, como o botão
 * segmentado. Seleção única obrigatória com semântica de rádio fica em
 * components/ui/segmented.tsx; aqui é aria-pressed (single) ou grupo (multiple).
 * Sem anel de foco (contorno da base, A11Y-03); desabilitado tracejado.
 */
const ToggleGroupContext = React.createContext<
  VariantProps<typeof toggleVariants> & { outlined?: boolean; spacing?: number }
>({
  size: "default",
  outlined: false,
  spacing: 0,
})

function ToggleGroup({
  className,
  outlined = false,
  size,
  spacing = 2,
  children,
  ...props
}: React.ComponentProps<typeof ToggleGroupPrimitive.Root> &
  VariantProps<typeof toggleVariants> & {
    outlined?: boolean
    /** Espaço entre os itens, em px. */
    spacing?: number
  }) {
  return (
    <ToggleGroupPrimitive.Root
      data-slot="toggle-group"
      data-variant={outlined ? "outline" : "default"}
      data-size={size}
      data-spacing={spacing}
      style={{ gap: spacing }}
      className={cn("group/toggle-group flex w-fit flex-wrap items-center", className)}
      {...props}
    >
      <ToggleGroupContext.Provider value={{ outlined, size, spacing }}>{children}</ToggleGroupContext.Provider>
    </ToggleGroupPrimitive.Root>
  )
}

function ToggleGroupItem({
  className,
  children,
  outlined,
  size,
  ...props
}: React.ComponentProps<typeof ToggleGroupPrimitive.Item> & VariantProps<typeof toggleVariants> & { outlined?: boolean }) {
  const context = React.useContext(ToggleGroupContext)
  const contorno = context.outlined || outlined
  const tamanho = context.size || size

  return (
    <ToggleGroupPrimitive.Item
      data-slot="toggle-group-item"
      data-variant={contorno ? "outline" : "default"}
      data-size={tamanho}
      data-spacing={context.spacing}
      className={cn(
        toggleVariants({ size: tamanho }),
        contorno && "border-ink bg-mist-100 hover:bg-mist-200 disabled:hover:bg-mist-100",
        "focus:z-10 focus-visible:z-10",
        className
      )}
      {...props}
    >
      {children}
    </ToggleGroupPrimitive.Item>
  )
}

export { ToggleGroup, ToggleGroupItem }
