"use client"

import * as React from "react"
import { Separator as SeparatorPrimitive } from "radix-ui"

import { cn } from "@/lib/utils"

/* Fio de 1px preto (estrutura). `suave` usa o fio #D2DDD2 de UI secundária. */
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
        "shrink-0 data-[orientation=horizontal]:h-px data-[orientation=horizontal]:w-full data-[orientation=vertical]:w-px data-[orientation=vertical]:self-stretch",
        suave ? "bg-mist-200" : "bg-ink",
        className
      )}
      {...props}
    />
  )
}

export { Separator }
