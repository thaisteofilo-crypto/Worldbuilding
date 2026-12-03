import * as React from "react"

import { cn } from "@/lib/utils"

/*
 * Rótulo visível de campo: text-ui (15→16px, escala de leitura, TIP-01), sempre associado por htmlFor (A11Y-09).
 * <label> nativo de propósito (sem o Label do Radix do shadcn): roda em
 * Server Component sem JS no cliente e select-none já evita a seleção no
 * duplo clique. Entrelinha 1.4, a do texto (body). Desabilitado só muda o
 * cursor: sem opacity-50 (IDV-03).
 */
function Label({ className, ...props }: React.ComponentProps<"label">) {
  return (
    <label
      data-slot="label"
      className={cn(
        "flex select-none items-center gap-2 font-sans text-ui font-semibold leading-[1.4] text-ink",
        "peer-disabled:cursor-not-allowed group-data-[disabled=true]:cursor-not-allowed",
        className
      )}
      {...props}
    />
  )
}

export { Label }
