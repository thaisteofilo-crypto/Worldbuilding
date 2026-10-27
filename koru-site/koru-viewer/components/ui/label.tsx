import * as React from "react"

import { cn } from "@/lib/utils"

/* Rótulo visível de campo: 16px, sempre associado por htmlFor (A11Y-09). */
function Label({ className, ...props }: React.ComponentProps<"label">) {
  return (
    <label
      data-slot="label"
      className={cn(
        "flex select-none items-center gap-2 font-sans text-base font-semibold leading-snug text-ink",
        "peer-disabled:cursor-not-allowed",
        className
      )}
      {...props}
    />
  )
}

export { Label }
