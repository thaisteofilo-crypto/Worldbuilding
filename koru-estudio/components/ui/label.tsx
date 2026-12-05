import * as React from "react"

import { cn } from "@/lib/utils"

/*
 * Rótulo visível de campo: text-ui, sempre associado por htmlFor. <label>
 * nativo de propósito (sem o Label do Radix): roda em Server Component sem JS
 * no cliente e select-none já evita a seleção no duplo clique. A entrelinha é
 * a do degrau text-ui. Desabilitado só muda o cursor: sem opacidade.
 */
function Label({ className, ...props }: React.ComponentProps<"label">) {
  return (
    <label
      data-slot="label"
      className={cn(
        "flex select-none items-center gap-2 font-sans text-ui font-semibold text-foreground",
        "peer-disabled:cursor-not-allowed group-data-[disabled=true]:cursor-not-allowed",
        className
      )}
      {...props}
    />
  )
}

export { Label }
