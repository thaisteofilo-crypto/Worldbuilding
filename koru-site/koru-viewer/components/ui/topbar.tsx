import * as React from "react"

import { cn } from "@/lib/utils"

/*
 * Barra superior: trilha à esquerda e ações à direita. Estrutura do
 * @overlens/legacy-components/core/topbar (Topbar, TopbarBreadcrumb,
 * TopbarActions). Trocas: papel sólido com fio mist-200 embaixo e altura de
 * --header-h (56px), no lugar do preto, do blur e da sombra inset; sem
 * blur (o fundo é sempre o papel). No celular só as ações (à direita); a
 * partir de md a trilha aparece. As ações são do app: cada tela monta as
 * suas (botões de 44px).
 */
function Topbar({ className, ...props }: React.ComponentProps<"header">) {
  return (
    <header
      data-slot="topbar"
      className={cn(
        "sticky top-0 z-30 flex h-(--header-h) w-full items-center justify-end border-b border-mist-200 bg-paper pr-3",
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
      className={cn("hidden items-center font-sans text-ui text-ink-muted md:flex", className)}
      {...props}
    />
  )
}

/** Contêiner das ações (cada app escolhe ícones e textos). */
function TopbarActions({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="topbar-actions" className={cn("flex items-center gap-1", className)} {...props} />
}

export { Topbar, TopbarActions, TopbarBreadcrumb }
