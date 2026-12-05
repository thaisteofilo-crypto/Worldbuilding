"use client"

import * as React from "react"
import { DotsThreeIcon, CaretRightIcon } from "@phosphor-icons/react"
import { Slot } from "radix-ui"

import { useLabels } from "@/lib/labels"
import { cn } from "@/lib/utils"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"

/*
 * Trilha de navegação (Breadcrumb, List com `collapsible`, Item, Link, Page,
 * Separator, Ellipsis). Texto muted, link em foreground com sublinhado no
 * hover; alvo de 44px em links e no botão de reticências (círculo, hover
 * surface); o popover das reticências é o de ui/popover. A página atual
 * segue como aria-current="page". Textos via useLabels (props sobrescrevem).
 */

function Breadcrumb({
  "aria-label": ariaLabel,
  ...props
}: React.ComponentProps<"nav">) {
  const labels = useLabels()
  return <nav aria-label={ariaLabel ?? labels.breadcrumb} data-slot="breadcrumb" {...props} />
}

type WithChildren = { children?: React.ReactNode }

function getInner(child: React.ReactNode) {
  return React.isValidElement(child) ? (child as React.ReactElement<WithChildren>).props.children : child
}

function CollapsedSeparator({ className }: { className?: string }) {
  return (
    <li role="presentation" aria-hidden="true" className={cn("[&>svg]:size-3.5", className)}>
      <CaretRightIcon weight="bold" />
    </li>
  )
}

function PopoverTrail({
  items,
  showCurrentPage,
  label,
}: {
  items: React.ReactNode[]
  showCurrentPage?: boolean
  label: string
}) {
  return (
    <nav aria-label={label}>
      <ol className="flex flex-col gap-1 text-ui">
        {items.map((child, index) => {
          const inner = getInner(child)
          const last = index === items.length - 1
          if (last && showCurrentPage && React.isValidElement(inner) && inner.type === BreadcrumbPage) {
            return (
              <li
                key={index}
                className="pointer-events-none inline-flex min-h-11 items-center gap-1.5 text-muted-foreground"
              >
                {(inner.props as WithChildren).children}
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

function EllipsisPopover({
  items,
  showCurrentPage,
  label,
  trailLabel,
}: {
  items: React.ReactNode[]
  showCurrentPage?: boolean
  /** Nome acessível do botão de reticências. */
  label: string
  /** Nome acessível da trilha dentro do popover. */
  trailLabel: string
}) {
  return (
    <Popover>
      <PopoverTrigger asChild>
        <button
          type="button"
          aria-label={label}
          className="focus-ring press flex size-11 items-center justify-center rounded-pill transition-colors hover:bg-surface hover:text-foreground"
        >
          <DotsThreeIcon weight="bold" className="size-6" />
        </button>
      </PopoverTrigger>
      <PopoverContent align="start" className="w-auto max-w-72">
        <PopoverTrail items={items} showCurrentPage={showCurrentPage} label={trailLabel} />
      </PopoverContent>
    </Popover>
  )
}

type BreadcrumbListProps = React.ComponentProps<"ol"> & {
  /** No celular, colapsa para `… > Página atual`; o toque em `…` abre a trilha completa num popover. */
  collapsible?: boolean
  /** Nome acessível do botão `…` do celular (padrão: labels.showFullTrail). */
  showFullTrailLabel?: string
  /** Nome acessível do botão `…` dos níveis do meio (padrão: labels.showHiddenLevels). */
  showHiddenLevelsLabel?: string
  /** Nome acessível da trilha dentro do popover (padrão: labels.breadcrumbFull). */
  fullTrailLabel?: string
}

function BreadcrumbList({
  className,
  collapsible = false,
  showFullTrailLabel,
  showHiddenLevelsLabel,
  fullTrailLabel,
  ...props
}: BreadcrumbListProps) {
  const labels = useLabels()
  const listClassName = cn(
    "flex flex-wrap items-center gap-1.5 font-sans text-ui text-muted-foreground break-words sm:gap-2.5",
    className
  )

  if (!collapsible) {
    return <ol data-slot="breadcrumb-list" className={listClassName} {...props} />
  }

  const children = React.Children.toArray(props.children)
  const items = children.filter((child) => {
    if (!React.isValidElement(child)) return false
    if (child.type === BreadcrumbSeparator) return false
    const inner = (child.props as WithChildren).children
    if (React.isValidElement(inner) && inner.type === BreadcrumbEllipsis) return false
    return true
  })
  const first = items[0]
  const middle = items.slice(1, -1)
  const last = items[items.length - 1]
  const trailLabel = fullTrailLabel ?? labels.breadcrumbFull

  return (
    <ol data-slot="breadcrumb-list" className={listClassName} {...props}>
      {/* Celular: … > Página atual */}
      <li className="inline-flex items-center gap-1.5 md:hidden">
        <EllipsisPopover
          items={items}
          showCurrentPage
          label={showFullTrailLabel ?? labels.showFullTrail}
          trailLabel={trailLabel}
        />
      </li>
      <CollapsedSeparator className="md:hidden" />
      <li className="inline-flex items-center gap-1.5 md:hidden">{getInner(last)}</li>

      {/* Telas largas: Início > … > Página atual */}
      {first && React.isValidElement(first) && (
        <li className="hidden items-center gap-1.5 md:inline-flex">{getInner(first)}</li>
      )}
      <CollapsedSeparator className="hidden md:inline-flex" />
      {middle.length > 0 && (
        <>
          <li className="hidden items-center gap-1.5 md:inline-flex">
            <EllipsisPopover
              items={middle}
              label={showHiddenLevelsLabel ?? labels.showHiddenLevels}
              trailLabel={trailLabel}
            />
          </li>
          <CollapsedSeparator className="hidden md:inline-flex" />
        </>
      )}
      {last && React.isValidElement(last) && (
        <li className="hidden items-center gap-1.5 md:inline-flex">{getInner(last)}</li>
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
        "focus-ring inline-flex min-h-11 items-center text-foreground underline-offset-4 transition-colors hover:underline",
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
      className={cn("font-normal text-muted-foreground", className)}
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

function BreadcrumbEllipsis({
  className,
  label,
  ...props
}: React.ComponentProps<"span"> & {
  /** Texto para leitor de tela (padrão: labels.more). */
  label?: string
}) {
  const labels = useLabels()
  return (
    <span
      data-slot="breadcrumb-ellipsis"
      role="presentation"
      aria-hidden="true"
      className={cn("flex size-11 items-center justify-center", className)}
      {...props}
    >
      <DotsThreeIcon weight="bold" className="size-6" />
      <span className="sr-only">{label ?? labels.more}</span>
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
export type { BreadcrumbListProps }
