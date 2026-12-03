"use client"

import * as React from "react"
import { HoverCard as HoverCardPrimitive } from "radix-ui"

import { cn } from "@/lib/utils"

/*
 * Cartão que aparece ao passar o mouse (hover-card). Estrutura do
 * legacy-components. Trocas: painel papel com fio mist-200, raio 12px e
 * shadow-float; entrada por `data-koru-menu` (0.96 → 1, 200ms ease-out).
 * Só abre com mouse: o conteúdo que importa precisa existir também fora
 * dele (a dica não é o único caminho para a informação).
 */

function HoverCard(props: React.ComponentProps<typeof HoverCardPrimitive.Root>) {
  return <HoverCardPrimitive.Root data-slot="hover-card" {...props} />
}

function HoverCardTrigger(props: React.ComponentProps<typeof HoverCardPrimitive.Trigger>) {
  return <HoverCardPrimitive.Trigger data-slot="hover-card-trigger" {...props} />
}

function HoverCardContent({
  className,
  align = "center",
  sideOffset = 12,
  style,
  ...props
}: React.ComponentProps<typeof HoverCardPrimitive.Content>) {
  return (
    <HoverCardPrimitive.Portal data-slot="hover-card-portal">
      <HoverCardPrimitive.Content
        data-slot="hover-card-content"
        data-koru-menu=""
        align={align}
        sideOffset={sideOffset}
        style={{ transformOrigin: "var(--radix-hover-card-content-transform-origin)", ...style }}
        className={cn(
          "z-50 w-64 rounded-md border border-mist-200 bg-paper p-4 font-sans text-ui text-ink shadow-float",
          className
        )}
        {...props}
      />
    </HoverCardPrimitive.Portal>
  )
}

export { HoverCard, HoverCardContent, HoverCardTrigger }
