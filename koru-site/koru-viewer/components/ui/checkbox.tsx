"use client"

import * as React from "react"

import { cn } from "@/lib/utils"

/*
 * Caixa de marcar com rótulo (UI-02: nenhum <input> cru fora de components/ui).
 * A caixa nativa de 24px na cor da tinta (accent-ink), dentro de um alvo de
 * 44px; o rótulo inteiro é clicável. Foco: o contorno de 2px da base.
 */
interface CheckboxProps extends Omit<React.ComponentProps<"input">, "type" | "children"> {
  /** Texto do rótulo (diz o que acontece ao marcar). */
  rotulo: React.ReactNode
}

export function Checkbox({ rotulo, className, ...props }: CheckboxProps) {
  return (
    <label data-slot="checkbox" className={cn("flex min-h-11 cursor-pointer items-center gap-3 text-ui font-medium", className)}>
      <span className="-ml-2.5 inline-flex size-11 shrink-0 items-center justify-center">
        <input type="checkbox" className="size-6 shrink-0 cursor-pointer accent-ink" {...props} />
      </span>
      {rotulo}
    </label>
  )
}
