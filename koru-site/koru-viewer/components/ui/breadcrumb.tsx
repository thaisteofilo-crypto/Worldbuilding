"use client"

import * as React from "react"
import { DotsThreeIcon, CaretRightIcon } from "@phosphor-icons/react"
import { Slot } from "radix-ui"

import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { cn } from "@/lib/utils"

/*
 * Trilha de navegação (breadcrumb). Estrutura do legacy-components
 * (Breadcrumb, List com `collapsible`, Item, Link, Page, Separator,
 * Ellipsis). Trocas: texto ink-muted, link em ink com sublinhado no hover;
 * alvo de 44px em links e no botão de reticências (círculo, hover mist-100);
 * o popover das reticências é o de components/ui/popover. Textos em pt-BR.
 * A página atual segue como aria-current="page".
 */

function Breadcrumb({ "aria-label": ariaLabel = "Trilha de navegação", ...props }: React.ComponentProps<"nav">) {
  return <nav aria-label={ariaLabel} data-slot="breadcrumb" {...props} />
}

type ComFilhos = { children?: React.ReactNode }

function getInner(child: React.ReactNode) {
  return React.isValidElement(child) ? (child as React.ReactElement<ComFilhos>).props.children : child
}

function Setinha({ className }: { className?: string }) {
  return (
    <li role="presentation" aria-hidden="true" className={cn("[&>svg]:size-3.5", className)}>
      <CaretRightIcon weight="bold" />
    </li>
  )
}

function ListaNoPopover({ items, mostrarPaginaAtual }: { items: React.ReactNode[]; mostrarPaginaAtual?: boolean }) {
  return (
    <nav aria-label="Trilha completa">
      <ol className="flex flex-col gap-1 text-ui">
        {items.map((child, index) => {
          const inner = getInner(child)
          const ultimo = index === items.length - 1
          if (ultimo && mostrarPaginaAtual && React.isValidElement(inner) && inner.type === BreadcrumbPage) {
            return (
              <li
                key={index}
                className="pointer-events-none inline-flex min-h-11 items-center gap-1.5 text-ink-muted"
              >
                {(inner.props as ComFilhos).children}
              </li>
            )
          }
          return (
            <li key={index} className="inline-flex items-center gap-1.5">
              {inner}
            </li>
          )
        })}
      </ol>
    </nav>
  )
}

function ReticenciasPopover({
  items,
  mostrarPaginaAtual,
  rotulo,
}: {
  items: React.ReactNode[]
  mostrarPaginaAtual?: boolean
  rotulo: string
}) {
  return (
    <Popover>
      <PopoverTrigger asChild>
        <button
          type="button"
          aria-label={rotulo}
          className="press flex size-11 items-center justify-center rounded-full transition-colors hover:bg-mist-100 hover:text-ink"
        >
          <DotsThreeIcon weight="bold" className="size-6" />
        </button>
      </PopoverTrigger>
      <PopoverContent align="start" className="w-auto max-w-72">
        <ListaNoPopover items={items} mostrarPaginaAtual={mostrarPaginaAtual} />
      </PopoverContent>
    </Popover>
  )
}

function BreadcrumbList({
  className,
  collapsible = false,
  ...props
}: React.ComponentProps<"ol"> & {
  /** No celular, colapsa para `… > Página atual`; o toque em `…` abre a trilha completa num popover. */
  collapsible?: boolean
}) {
  const listClassName = cn("flex flex-wrap items-center gap-1.5 font-sans text-ui text-ink-muted break-words sm:gap-2.5", className)

  if (!collapsible) {
    return <ol data-slot="breadcrumb-list" className={listClassName} {...props} />
  }

  const filhos = React.Children.toArray(props.children)
  const itens = filhos.filter((child) => {
    if (!React.isValidElement(child)) return false
    if (child.type === BreadcrumbSeparator) return false
    const inner = (child.props as ComFilhos).children
    if (React.isValidElement(inner) && inner.type === BreadcrumbEllipsis) return false
    return true
  })
  const primeiro = itens[0]
  const meio = itens.slice(1, -1)
  const ultimo = itens[itens.length - 1]

  return (
    <ol data-slot="breadcrumb-list" className={listClassName} {...props}>
      {/* Celular: … > Página atual */}
      <li className="inline-flex items-center gap-1.5 md:hidden">
        <ReticenciasPopover items={itens} mostrarPaginaAtual rotulo="Mostrar a trilha completa" />
      </li>
      <Setinha className="md:hidden" />
      <li className="inline-flex items-center gap-1.5 md:hidden">{getInner(ultimo)}</li>

      {/* Telas largas: Início > … > Página atual */}
      {primeiro && React.isValidElement(primeiro) && (
        <li className="hidden items-center gap-1.5 md:inline-flex">{getInner(primeiro)}</li>
      )}
      <Setinha className="hidden md:inline-flex" />
      {meio.length > 0 && (
        <>
          <li className="hidden items-center gap-1.5 md:inline-flex">
            <ReticenciasPopover items={meio} rotulo="Mostrar os níveis ocultos" />
          </li>
          <Setinha className="hidden md:inline-flex" />
        </>
      )}
      {ultimo && React.isValidElement(ultimo) && (
        <li className="hidden items-center gap-1.5 md:inline-flex">{getInner(ultimo)}</li>
      )}
    </ol>
  )
}

function BreadcrumbItem({ className, ...props }: React.ComponentProps<"li">) {
  return <li data-slot="breadcrumb-item" className={cn("inline-flex items-center gap-1.5", className)} {...props} />
}

function BreadcrumbLink({
  asChild,
  className,
  ...props
}: React.ComponentProps<"a"> & { asChild?: boolean }) {
  const Comp = asChild ? Slot.Root : "a"
  return (
    <Comp
      data-slot="breadcrumb-link"
      className={cn(
        "inline-flex min-h-11 items-center text-ink underline-offset-4 transition-colors hover:underline",
        className
      )}
      {...props}
    />
  )
}

/** Página atual: não interativa. */
function BreadcrumbPage({ className, ...props }: React.ComponentProps<"span">) {
  return (
    <span
      data-slot="breadcrumb-page"
      role="link"
      aria-disabled="true"
      aria-current="page"
      className={cn("font-normal text-ink-muted", className)}
      {...props}
    />
  )
}

function BreadcrumbSeparator({ children, className, ...props }: React.ComponentProps<"li">) {
  return (
    <li
      data-slot="breadcrumb-separator"
      role="presentation"
      aria-hidden="true"
      className={cn("[&>svg]:size-3.5", className)}
      {...props}
    >
      {children ?? <CaretRightIcon weight="bold" />}
    </li>
  )
}

function BreadcrumbEllipsis({ className, ...props }: React.ComponentProps<"span">) {
  return (
    <span
      data-slot="breadcrumb-ellipsis"
      role="presentation"
      aria-hidden="true"
      className={cn("flex size-11 items-center justify-center", className)}
      {...props}
    >
      <DotsThreeIcon weight="bold" className="size-6" />
      <span className="sr-only">Mais</span>
    </span>
  )
}

export {
  Breadcrumb,
  BreadcrumbEllipsis,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
}
