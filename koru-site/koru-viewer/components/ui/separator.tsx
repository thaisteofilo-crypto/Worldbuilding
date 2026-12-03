"use client"

import * as React from "react"
import { Separator as SeparatorPrimitive } from "radix-ui"

import { cn } from "@/lib/utils"

/*
 * Fio de 1px de tinta (estrutura). `suave` usa o fio mist-200 de UI
 * secundária. Decorativo por padrão (some da árvore de acessibilidade);
 * com decorative={false} o Radix põe role="separator" e aria-orientation.
 * Vertical: self-stretch em flex e h-full fora dele (base do shadcn).
 */
function Separator({
  className,
  orientation = "horizontal",
  decorative = true,
  suave = false,
  ...props
}: React.ComponentProps<typeof SeparatorPrimitive.Root> & { suave?: boolean }) {
  return (
    <SeparatorPrimitive.Root
      data-slot="separator"
      decorative={decorative}
      orientation={orientation}
      className={cn(
        "shrink-0 data-[orientation=horizontal]:h-px data-[orientation=horizontal]:w-full data-[orientation=vertical]:h-full data-[orientation=vertical]:w-px data-[orientation=vertical]:self-stretch",
        suave ? "bg-mist-200" : "bg-ink",
        className
      )}
      {...props}
    />
  )
}

export { Separator }
