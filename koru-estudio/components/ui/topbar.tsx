import * as React from "react"

import { cn } from "@/lib/utils"

/*
 * Barra superior: trilha à esquerda e ações à direita. Papel sólido sem fio
 * (separa pelo fundo) e altura de --topbar-h, sem blur. No celular só as ações (à
 * direita); a partir de md a trilha aparece. As ações são de quem usa: cada
 * tela monta as suas (botões de 44px).
 */
function Topbar({ className, ...props }: React.ComponentProps<"header">) {
  return (
    <header
      data-slot="topbar"
      className={cn(
        "sticky top-0 z-sticky flex h-(--topbar-h) w-full items-center justify-end bg-background pr-3",
        "md:justify-between md:pl-5",
        className
      )}
      {...props}
    />
  )
}

/** Trilha à esquerda; escondida no celular. */
function TopbarBreadcrumb({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="topbar-breadcrumb"
      className={cn("hidden items-center font-sans text-ui text-muted-foreground md:flex", className)}
      {...props}
    />
  )
}

/** Contêiner das ações (cada tela escolhe ícones e textos). */
function TopbarActions({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="topbar-actions" className={cn("flex items-center gap-1", className)} {...props} />
}

export { Topbar, TopbarActions, TopbarBreadcrumb }
