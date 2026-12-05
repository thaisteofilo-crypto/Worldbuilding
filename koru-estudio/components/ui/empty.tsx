import * as React from "react"

import { cn } from "@/lib/utils"

/*
 * Estado vazio em partes: Empty, EmptyHeader, EmptyMedia, EmptyTitle,
 * EmptyDescription e EmptyContent. Uma frase e no máximo uma ação. Sem borda
 * tracejada (o tracejado quer dizer "desabilitado"). Para uma lista com
 * ilustração própria, monte estas partes no projeto.
 */
function Empty({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="empty"
      className={cn(
        "flex min-w-0 flex-1 flex-col items-center justify-center gap-6 rounded-sheet p-6 text-center text-balance md:p-12",
        className
      )}
      {...props}
    />
  )
}

function EmptyHeader({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="empty-header" className={cn("flex max-w-sm flex-col items-center gap-2 text-center", className)} {...props} />
}

/** Ícone ou ilustração. `contained` põe o ícone num círculo de superfície. */
function EmptyMedia({ className, contained = false, ...props }: React.ComponentProps<"div"> & { contained?: boolean }) {
  return (
    <div
      data-slot="empty-media"
      data-variant={contained ? "icon" : "default"}
      className={cn(
        "mb-2 flex shrink-0 items-center justify-center [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-10",
        contained ? "size-14 rounded-pill border border-border bg-surface text-foreground" : "bg-transparent text-foreground",
        className
      )}
      {...props}
    />
  )
}

function EmptyTitle({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="empty-title" className={cn("font-display text-lead font-light text-foreground", className)} {...props} />
}

function EmptyDescription({ className, ...props }: React.ComponentProps<"p">) {
  return (
    <p
      data-slot="empty-description"
      className={cn(
        "font-sans text-ui text-muted-foreground [&>a]:underline [&>a]:underline-offset-4 [&>a:hover]:text-primary-hover",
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
      className={cn("flex w-full max-w-sm min-w-0 flex-col items-center gap-4 font-sans text-ui text-balance", className)}
      {...props}
    />
  )
}

export { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle }
