import * as React from "react"
import { Slot } from "radix-ui"
import { cva, type VariantProps } from "class-variance-authority"

import { Separator } from "@/components/ui/separator"
import { cn } from "@/lib/utils"

/*
 * Linha de lista com mídia, conteúdo e ações. Estrutura do
 * @overlens/legacy-components/base/item (ItemGroup, Item, ItemMedia,
 * ItemContent, ItemTitle, ItemDescription, ItemActions, ItemHeader,
 * ItemFooter, ItemSeparator; variantes default/outline/muted; asChild).
 * Trocas: raio 12px (md), fio mist-200, fundo areia no `muted`, hover em
 * mist-50 só quando o item é link (<a>, só mouse), ícone em círculo.
 * Sem anel de foco do shadcn: o foco é o contorno da camada base (A11Y-03).
 * Quem põe um botão ou link dentro do Item garante o alvo de 44px; o Item
 * link (asChild) tem altura mínima de 44px.
 */
function ItemGroup({ className, ...props }: React.ComponentProps<"div">) {
  return <div role="list" data-slot="item-group" className={cn("group/item-group flex flex-col", className)} {...props} />
}

/** Fio horizontal entre itens de um ItemGroup. */
function ItemSeparator({ className, ...props }: React.ComponentProps<typeof Separator>) {
  return (
    <Separator
      role="none"
      data-slot="item-separator"
      orientation="horizontal"
      suave
      className={cn("my-0", className)}
      {...props}
    />
  )
}

const itemVariants = cva(
  [
    "group/item flex flex-wrap items-center rounded-md border border-transparent font-sans text-ui text-ink",
    "[a&]:press-grande [a&]:min-h-11 [a&]:hover:bg-mist-50",
  ].join(" "),
  {
    variants: {
      variant: {
        default: "bg-transparent",
        outline: "border-mist-200",
        muted: "bg-mist-100",
      },
    },
    defaultVariants: { variant: "default" },
  }
)

/** Linha versátil com espaços de mídia, conteúdo e ações. */
function Item({
  className,
  variant = "default",
  asChild = false,
  ...props
}: React.ComponentProps<"div"> & VariantProps<typeof itemVariants> & { asChild?: boolean }) {
  const styles = cn(itemVariants({ variant }), "gap-4 p-4", className)

  if (asChild) {
    return (
      <div role="listitem" data-slot="item" data-variant={variant}>
        <Slot.Root className={styles} {...props} />
      </div>
    )
  }

  return <div role="listitem" data-slot="item" data-variant={variant} className={styles} {...props} />
}

const itemMediaVariants = cva(
  "flex shrink-0 items-center justify-center gap-2 group-has-[[data-slot=item-description]]/item:translate-y-0.5 group-has-[[data-slot=item-description]]/item:self-start [&_svg]:pointer-events-none",
  {
    variants: {
      variant: {
        default: "bg-transparent [&_svg:not([class*='size-'])]:size-6",
        icon: "size-10 rounded-full border border-mist-200 bg-mist-100 [&_svg:not([class*='size-'])]:size-5",
        image: "size-12 overflow-hidden rounded-sm [&_img]:size-full [&_img]:object-cover",
      },
    },
    defaultVariants: { variant: "default" },
  }
)

/** Mídia (ícone, avatar ou imagem) no início do Item. */
function ItemMedia({
  className,
  variant = "default",
  ...props
}: React.ComponentProps<"div"> & VariantProps<typeof itemMediaVariants>) {
  return (
    <div
      data-slot="item-media"
      data-variant={variant}
      className={cn(itemMediaVariants({ variant, className }))}
      {...props}
    />
  )
}

/** Área principal com título e descrição. */
function ItemContent({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="item-content"
      className={cn("flex flex-1 flex-col gap-1 [&+[data-slot=item-content]]:flex-none", className)}
      {...props}
    />
  )
}

/** Linha de título dentro do ItemContent. */
function ItemTitle({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="item-title"
      className={cn("flex w-fit items-center gap-2 text-ui font-medium leading-snug", className)}
      {...props}
    />
  )
}

/** Texto secundário do ItemContent, em ink-muted. */
function ItemDescription({ className, ...props }: React.ComponentProps<"p">) {
  return (
    <p
      data-slot="item-description"
      className={cn(
        "line-clamp-2 text-ui font-normal leading-normal text-ink-muted text-pretty",
        "[&>a]:underline [&>a]:underline-offset-4 [&>a:hover]:text-ink",
        className
      )}
      {...props}
    />
  )
}

/** Botões ou controles à direita do Item. */
function ItemActions({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="item-actions" className={cn("flex items-center gap-2", className)} {...props} />
}

/** Linha de cabeçalho na largura toda do Item. */
function ItemHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div data-slot="item-header" className={cn("flex basis-full items-center justify-between gap-2", className)} {...props} />
  )
}

/** Linha de rodapé na largura toda do Item. */
function ItemFooter({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div data-slot="item-footer" className={cn("flex basis-full items-center justify-between gap-2", className)} {...props} />
  )
}

export {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemFooter,
  ItemGroup,
  ItemHeader,
  ItemMedia,
  ItemSeparator,
  ItemTitle,
}
