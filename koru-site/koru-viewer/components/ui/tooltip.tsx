"use client"

import * as React from "react"
import { Tooltip as TooltipPrimitive } from "radix-ui"

import { cn } from "@/lib/utils"

/*
 * Tooltip. Estrutura do legacy-components (Provider, Trigger, Content com
 * seta, Shortcut). Trocas: balão de tinta com texto papel (único painel
 * escuro do sistema, como dica curta), raio 12px, Inter 13px; o atalho é
 * uma pílula papel. Entrada por `data-koru-menu` (0.96 → 1 em 200ms
 * ease-out, receita 4.8). Dica não substitui rótulo: quem só tem ícone
 * continua precisando de aria-label.
 */

function TooltipProvider({
  delayDuration = 0,
  ...props
}: React.ComponentProps<typeof TooltipPrimitive.Provider>) {
  return <TooltipPrimitive.Provider data-slot="tooltip-provider" delayDuration={delayDuration} {...props} />
}

function Tooltip(props: React.ComponentProps<typeof TooltipPrimitive.Root>) {
  return <TooltipPrimitive.Root data-slot="tooltip" {...props} />
}

function TooltipTrigger(props: React.ComponentProps<typeof TooltipPrimitive.Trigger>) {
  return <TooltipPrimitive.Trigger data-slot="tooltip-trigger" {...props} />
}

function TooltipContent({
  className,
  sideOffset = 6,
  style,
  children,
  ...props
}: React.ComponentProps<typeof TooltipPrimitive.Content>) {
  return (
    <TooltipPrimitive.Portal>
      <TooltipPrimitive.Content
        data-slot="tooltip-content"
        data-koru-menu=""
        sideOffset={sideOffset}
        style={{ transformOrigin: "var(--radix-tooltip-content-transform-origin)", ...style }}
        className={cn(
          "z-50 flex w-fit items-center gap-2 rounded-md bg-ink px-3 py-1.5 font-sans text-caption font-medium text-paper text-balance",
          className
        )}
        {...props}
      >
        {children}
        <TooltipPrimitive.Arrow className="z-50 size-2.5 translate-y-[calc(-50%-2px)] rotate-45 rounded-[2px] bg-ink fill-ink" />
      </TooltipPrimitive.Content>
    </TooltipPrimitive.Portal>
  )
}

/** Atalho de teclado dentro do balão. */
function TooltipShortcut({ className, ...props }: React.ComponentProps<"kbd">) {
  return (
    <kbd
      data-slot="tooltip-shortcut"
      className={cn(
        "-my-0.5 inline-flex items-center justify-center rounded-full bg-paper px-2 py-0.5 font-sans text-caption font-medium text-ink",
        className
      )}
      {...props}
    />
  )
}

export { Tooltip, TooltipContent, TooltipProvider, TooltipShortcut, TooltipTrigger }
