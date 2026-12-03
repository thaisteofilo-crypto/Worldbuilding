import * as React from "react"

import { cn } from "@/lib/utils"

/*
 * Painel: raio 12, fio preto, papel. Sem sombra (o switch-lit não usa sombra
 * em card). Peças da base shadcn: cabeçalho (título, descrição e ação à
 * direita), conteúdo e rodapé; `size="sm"` aperta o respiro.
 * O título é Hanken (text-obra), como título de obra em card e FAQ; o
 * Inter Tight 300 fica para títulos de página e seção.
 * Estrutura do @overlens/legacy-components/core/card (Card, Header, Title,
 * Description, Content, Footer) mantida; CardAction e `size` vêm do shadcn.
 */
function Card({ className, size = "default", ...props }: React.ComponentProps<"div"> & { size?: "default" | "sm" }) {
  return (
    <div
      data-slot="card"
      data-size={size}
      className={cn(
        "group/card flex flex-col gap-4 overflow-hidden rounded-md border border-ink bg-paper py-4 text-ui text-ink data-[size=sm]:gap-3 data-[size=sm]:py-3",
        className
      )}
      {...props}
    />
  )
}

function CardHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-header"
      className={cn(
        "grid auto-rows-min items-start gap-1 px-4 has-data-[slot=card-action]:grid-cols-[1fr_auto] group-data-[size=sm]/card:px-3",
        className
      )}
      {...props}
    />
  )
}

function CardTitle({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="card-title" className={cn("font-serif text-obra font-medium", className)} {...props} />
}

function CardDescription({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="card-description" className={cn("text-ui text-ink", className)} {...props} />
}

/* Ação no canto do cabeçalho (ex.: um botão), ao lado do título e da descrição. */
function CardAction({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-action"
      className={cn("col-start-2 row-span-2 row-start-1 self-start justify-self-end", className)}
      {...props}
    />
  )
}

function CardContent({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="card-content" className={cn("px-4 group-data-[size=sm]/card:px-3", className)} {...props} />
}

function CardFooter({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-footer"
      className={cn("flex flex-wrap items-center gap-2 px-4 group-data-[size=sm]/card:px-3", className)}
      {...props}
    />
  )
}

export { Card, CardHeader, CardTitle, CardDescription, CardAction, CardContent, CardFooter }
