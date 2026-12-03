import * as React from "react"

import { cn } from "@/lib/utils"

/*
 * Estado vazio em partes (HEU-02: 1 frase, no máximo 1 ação). Estrutura do
 * Empty do @overlens/legacy-components (Empty, EmptyHeader, EmptyMedia,
 * EmptyTitle, EmptyDescription, EmptyContent); trocados: cores, raio de
 * 24px e fontes (título e frase em Inter leve). Sem borda tracejada: no
 * Korú o tracejado quer dizer "desabilitado" (IDV-03).
 * Para lista com a ilustração do Korú, use components/ui/estado-vazio.tsx,
 * que monta estas partes.
 */
function Empty({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="empty"
      className={cn(
        "flex min-w-0 flex-1 flex-col items-center justify-center gap-6 rounded-lg p-6 text-center text-balance md:p-12",
        className
      )}
      {...props}
    />
  )
}

function EmptyHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div data-slot="empty-header" className={cn("flex max-w-sm flex-col items-center gap-2 text-center", className)} {...props} />
  )
}

/** Ícone ou ilustração. `contained` põe o ícone num círculo de areia. */
function EmptyMedia({
  className,
  contained = false,
  ...props
}: React.ComponentProps<"div"> & { contained?: boolean }) {
  return (
    <div
      data-slot="empty-media"
      data-variant={contained ? "icon" : "default"}
      className={cn(
        "mb-2 flex shrink-0 items-center justify-center [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-10",
        contained ? "size-14 rounded-full border border-ink bg-mist-100 text-ink" : "bg-transparent text-ink",
        className
      )}
      {...props}
    />
  )
}

function EmptyTitle({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div data-slot="empty-title" className={cn("font-display text-obra font-light text-ink", className)} {...props} />
  )
}

function EmptyDescription({ className, ...props }: React.ComponentProps<"p">) {
  return (
    <p
      data-slot="empty-description"
      className={cn(
        "font-sans text-ui text-ink-muted [&>a:hover]:text-destaque [&>a]:underline [&>a]:underline-offset-4",
        className
      )}
      {...props}
    />
  )
}

/** Área da ação, abaixo do cabeçalho. */
function EmptyContent({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="empty-content"
      className={cn("flex w-full min-w-0 max-w-sm flex-col items-center gap-4 font-sans text-ui text-balance", className)}
      {...props}
    />
  )
}

export { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle }
