"use client"

import * as React from "react"
import { CaretLeftIcon, CaretRightIcon, DotsThreeIcon } from "@phosphor-icons/react"

import { Button, buttonVariants } from "@/components/ui/button"
import { cn } from "@/lib/utils"

/*
 * Paginação. Estrutura do legacy-components (Pagination, Content, Item,
 * Link, Previous, Next, Ellipsis, Status). Trocas: cada link é pílula
 * montada com `buttonVariants` de components/ui/button (variante
 * "segmentado": areia com fio de tinta); a página atual leva
 * aria-current="page" e o fio interno de 2px (shadow-marcado) com fundo
 * mist-200, como a opção marcada do segmentado. Alvo de 44px. Textos em
 * pt-BR. "use client" porque `buttonVariants` sai de um módulo cliente.
 */

function Pagination({ className, ...props }: React.ComponentProps<"nav">) {
  return (
    <nav
      aria-label="Paginação"
      data-slot="pagination"
      className={cn("mx-auto flex w-full justify-center", className)}
      {...props}
    />
  )
}

function PaginationContent({ className, ...props }: React.ComponentProps<"ul">) {
  return <ul data-slot="pagination-content" className={cn("flex flex-row items-center gap-1", className)} {...props} />
}

function PaginationItem(props: React.ComponentProps<"li">) {
  return <li data-slot="pagination-item" {...props} />
}

type PaginationLinkProps = {
  isActive?: boolean
} & Pick<React.ComponentProps<typeof Button>, "size"> &
  React.ComponentProps<"a">

function PaginationLink({ className, isActive, size = "icone", ...props }: PaginationLinkProps) {
  return (
    <a
      aria-current={isActive ? "page" : undefined}
      data-slot="pagination-link"
      data-active={isActive}
      className={cn(
        buttonVariants({ variant: "segmentado", size }),
        "aria-[current=page]:bg-mist-200 aria-[current=page]:shadow-marcado",
        className
      )}
      {...props}
    />
  )
}

function PaginationPrevious({ className, ...props }: React.ComponentProps<typeof PaginationLink>) {
  return (
    <PaginationLink aria-label="Ir para a página anterior" size="compacto" className={cn("gap-1", className)} {...props}>
      <CaretLeftIcon aria-hidden="true" />
      <span className="hidden sm:block">Anterior</span>
    </PaginationLink>
  )
}

function PaginationNext({ className, ...props }: React.ComponentProps<typeof PaginationLink>) {
  return (
    <PaginationLink aria-label="Ir para a próxima página" size="compacto" className={cn("gap-1", className)} {...props}>
      <span className="hidden sm:block">Próxima</span>
      <CaretRightIcon aria-hidden="true" />
    </PaginationLink>
  )
}

function PaginationEllipsis({ className, ...props }: React.ComponentProps<"span">) {
  return (
    <span
      aria-hidden
      data-slot="pagination-ellipsis"
      className={cn("flex size-11 items-center justify-center", className)}
      {...props}
    >
      <DotsThreeIcon weight="bold" className="size-6" />
      <span className="sr-only">Mais páginas</span>
    </span>
  )
}

/** Indicador de página para o celular ("3 / 10"); escondido de sm em diante. */
function PaginationStatus({
  current,
  total,
  className,
  ...props
}: React.ComponentProps<"span"> & { current: number; total: number }) {
  return (
    <span
      data-slot="pagination-status"
      className={cn("flex items-center font-sans text-caption tabular-nums text-ink-muted sm:hidden", className)}
      {...props}
    >
      {current}
      <span className="mx-1">/</span>
      {total}
    </span>
  )
}

export {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
  PaginationStatus,
}
