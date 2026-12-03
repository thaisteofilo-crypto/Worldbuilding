import * as React from "react"

import { cn } from "@/lib/utils"

/* Skeleton em areia (mist-100, #EADFD0) nas proporções reais, sempre com
 * canto (FORM-02); sem spinner (HEU-02). Pulso de 2s desligado sob
 * reduced-motion. O conteúdo que chega no lugar entra por fade de 200ms
 * (.chega e .page-fade em app/globals.css), sem salto (MOV-02).
 * Base: Skeleton do shadcn (new-york-v4: data-slot, animate-pulse, bg de
 * token). Acréscimos daqui: decorativo por padrão (aria-hidden); com
 * `aria-label`, vira um status próprio (role="status" + aria-busy), porque
 * aria-label num <div> sem papel não é lido. Para vários blocos, prefira um
 * SkeletonContainer com o rótulo e os blocos mudos dentro. */
function Skeleton({ className, "aria-label": ariaLabel, role, ...props }: React.ComponentProps<"div">) {
  const rotulado = Boolean(ariaLabel)
  return (
    <div
      data-slot="skeleton"
      aria-hidden={rotulado ? undefined : true}
      aria-label={ariaLabel}
      role={role ?? (rotulado ? "status" : undefined)}
      aria-busy={rotulado ? true : undefined}
      className={cn("animate-pulse rounded-sm bg-mist-100", className)}
      {...props}
    />
  )
}

/* Invólucro de um esqueleto de página ou de lista: um único anúncio
 * ("Carregando…") para o leitor de tela e os blocos mudos dentro. Sem JS,
 * app/globals.css esconde todo [data-slot="skeleton-container"] e mostra o
 * conteúdo já transmitido (A11Y-10). */
function SkeletonContainer({ className, "aria-label": ariaLabel = "Carregando", ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="skeleton-container"
      role="status"
      aria-busy="true"
      aria-live="polite"
      aria-label={ariaLabel}
      className={cn("flex flex-col", className)}
      {...props}
    />
  )
}

export { Skeleton, SkeletonContainer }
