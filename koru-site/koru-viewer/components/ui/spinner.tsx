import * as React from "react"

import { cn } from "@/lib/utils"

/*
 * Indicador de carregamento pequeno (dentro de botão ou de aviso). Para
 * blocos de página o Korú usa Skeleton, não spinner (HEU-02).
 * Estrutura do Spinner do @overlens/legacy-components (anel com um quarto
 * aberto, role="status"); trocados: rótulo em português e giro com
 * `--ease-in-out` (nunca linear, MOV-01). Sob reduced-motion o giro para
 * (app/globals.css zera .animate-spin) e o anel vira tracejado fechado,
 * para não parecer um anel quebrado. Dentro de outro status (toast, botão
 * em aria-busy), passe role={undefined} aria-label={undefined} aria-hidden.
 */
function Spinner({ className, style, ...props }: React.ComponentProps<"span">) {
  return (
    <span
      data-slot="spinner"
      role="status"
      aria-label="Carregando"
      className={cn(
        "inline-block size-4 shrink-0 animate-spin rounded-full border-2 border-current border-t-transparent",
        "motion-reduce:border-dashed motion-reduce:border-t-current",
        className
      )}
      style={{ animationTimingFunction: "var(--ease-in-out)", ...style }}
      {...props}
    />
  )
}

export { Spinner }
