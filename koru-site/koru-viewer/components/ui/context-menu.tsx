"use client"

import * as React from "react"
import { CaretRightIcon, CheckIcon, CircleIcon } from "@phosphor-icons/react"
import { ContextMenu as ContextMenuPrimitive } from "radix-ui"

import { cn } from "@/lib/utils"

/*
 * Menu de contexto (context-menu).
 * Estrutura do legacy-components (subcomponentes, props, data-slot, a11y do
 * Radix). Trocas: painel papel com fio mist-200, raio 12px e shadow-float;
 * item em pílula de 44px com realce mist-50; desabilitado com borda
 * tracejada (IDV-03); destructive vira a cor de destaque; sem anel de foco
 * (o contorno vem da base, A11Y-03). Entrada e saída por `data-koru-menu`
 * (app/globals.css, receita 4.8): 0.96 → 1 em 200ms ease-out, sem keyframes.
 */
const PANEL =
  "z-50 min-w-[8rem] rounded-md border border-mist-200 bg-paper p-1 font-sans text-ui text-ink shadow-float"
const ITEM =
  "relative flex min-h-11 cursor-default select-none items-center gap-2 rounded-full border border-transparent px-4 text-ui focus:bg-mist-50 data-[highlighted]:bg-mist-50 data-[disabled]:pointer-events-none data-[disabled]:border-dashed data-[disabled]:border-ink-muted data-[disabled]:text-ink-muted [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-5 [&_svg:not([class*='text-'])]:text-ink-muted"

/** Menu aberto com o botão direito (ou toque longo). */
function ContextMenu(props: React.ComponentProps<typeof ContextMenuPrimitive.Root>) {
  return <ContextMenuPrimitive.Root data-slot="context-menu" {...props} />
}

/** Área que abre o menu de contexto. */
function ContextMenuTrigger(props: React.ComponentProps<typeof ContextMenuPrimitive.Trigger>) {
  return <ContextMenuPrimitive.Trigger data-slot="context-menu-trigger" {...props} />
}

/** Painel flutuante dos itens. */
function ContextMenuContent({
  className,
  style,
  ...props
}: React.ComponentProps<typeof ContextMenuPrimitive.Content>) {
  return (
    <ContextMenuPrimitive.Portal>
      <ContextMenuPrimitive.Content
        data-slot="context-menu-content"
        data-koru-menu=""
        style={{ transformOrigin: "var(--radix-context-menu-content-transform-origin)", ...style }}
        className={cn(PANEL, "max-h-(--radix-context-menu-content-available-height) overflow-y-auto overflow-x-hidden", className)}
        {...props}
      />
    </ContextMenuPrimitive.Portal>
  )
}

/** Grupo de itens relacionados. */
function ContextMenuGroup(props: React.ComponentProps<typeof ContextMenuPrimitive.Group>) {
  return <ContextMenuPrimitive.Group data-slot="context-menu-group" {...props} />
}

/** Portal para renderizar o painel fora da hierarquia do DOM. */
function ContextMenuPortal(props: React.ComponentProps<typeof ContextMenuPrimitive.Portal>) {
  return <ContextMenuPrimitive.Portal data-slot="context-menu-portal" {...props} />
}

/** Item selecionável. `variant="destructive"` usa a cor de destaque. */
function ContextMenuItem({
  className,
  inset,
  variant = "default",
  ...props
}: React.ComponentProps<typeof ContextMenuPrimitive.Item> & {
  inset?: boolean
  variant?: "default" | "destructive"
}) {
  return (
    <ContextMenuPrimitive.Item
      data-slot="context-menu-item"
      data-inset={inset}
      data-variant={variant}
      className={cn(
        ITEM,
        "data-[inset]:pl-10 data-[variant=destructive]:text-destaque data-[variant=destructive]:[&_svg]:text-destaque",
        className
      )}
      {...props}
    />
  )
}

/** Item com marca de seleção (caixa). */
function ContextMenuCheckboxItem({
  className,
  children,
  checked,
  ...props
}: React.ComponentProps<typeof ContextMenuPrimitive.CheckboxItem>) {
  return (
    <ContextMenuPrimitive.CheckboxItem
      data-slot="context-menu-checkbox-item"
      className={cn(ITEM, "pl-10", className)}
      checked={checked}
      {...props}
    >
      <span className="pointer-events-none absolute left-4 flex size-4 items-center justify-center">
        <ContextMenuPrimitive.ItemIndicator>
          <CheckIcon weight="bold" className="size-4" />
        </ContextMenuPrimitive.ItemIndicator>
      </span>
      {children}
    </ContextMenuPrimitive.CheckboxItem>
  )
}

/** Grupo de itens de escolha única. */
function ContextMenuRadioGroup(props: React.ComponentProps<typeof ContextMenuPrimitive.RadioGroup>) {
  return <ContextMenuPrimitive.RadioGroup data-slot="context-menu-radio-group" {...props} />
}

/** Item de escolha única, com ponto de seleção. */
function ContextMenuRadioItem({
  className,
  children,
  ...props
}: React.ComponentProps<typeof ContextMenuPrimitive.RadioItem>) {
  return (
    <ContextMenuPrimitive.RadioItem data-slot="context-menu-radio-item" className={cn(ITEM, "pl-10", className)} {...props}>
      <span className="pointer-events-none absolute left-4 flex size-4 items-center justify-center">
        <ContextMenuPrimitive.ItemIndicator>
          <CircleIcon weight="fill" className="size-2" />
        </ContextMenuPrimitive.ItemIndicator>
      </span>
      {children}
    </ContextMenuPrimitive.RadioItem>
  )
}

/** Rótulo não interativo de um grupo. */
function ContextMenuLabel({
  className,
  inset,
  ...props
}: React.ComponentProps<typeof ContextMenuPrimitive.Label> & { inset?: boolean }) {
  return (
    <ContextMenuPrimitive.Label
      data-slot="context-menu-label"
      data-inset={inset}
      className={cn(
        "px-4 py-2 font-sans text-caption font-medium uppercase tracking-[0.08em] text-ink-muted data-[inset]:pl-10",
        className
      )}
      {...props}
    />
  )
}

/** Fio entre grupos de itens. */
function ContextMenuSeparator({ className, ...props }: React.ComponentProps<typeof ContextMenuPrimitive.Separator>) {
  return (
    <ContextMenuPrimitive.Separator
      data-slot="context-menu-separator"
      className={cn("-mx-1 my-1 h-px bg-mist-200", className)}
      {...props}
    />
  )
}

/** Atalho de teclado ao lado do item. */
function ContextMenuShortcut({ className, ...props }: React.ComponentProps<"span">) {
  return (
    <span
      data-slot="context-menu-shortcut"
      className={cn("ml-auto font-sans text-caption tracking-widest text-ink-muted", className)}
      {...props}
    />
  )
}

/** Submenu. */
function ContextMenuSub(props: React.ComponentProps<typeof ContextMenuPrimitive.Sub>) {
  return <ContextMenuPrimitive.Sub data-slot="context-menu-sub" {...props} />
}

/** Item que abre um submenu. */
function ContextMenuSubTrigger({
  className,
  inset,
  children,
  ...props
}: React.ComponentProps<typeof ContextMenuPrimitive.SubTrigger> & { inset?: boolean }) {
  return (
    <ContextMenuPrimitive.SubTrigger
      data-slot="context-menu-sub-trigger"
      data-inset={inset}
      className={cn(ITEM, "data-[inset]:pl-10 data-[state=open]:bg-mist-50", className)}
      {...props}
    >
      {children}
      <CaretRightIcon weight="bold" className="ml-auto" />
    </ContextMenuPrimitive.SubTrigger>
  )
}

/** Painel do submenu. */
function ContextMenuSubContent({
  className,
  style,
  ...props
}: React.ComponentProps<typeof ContextMenuPrimitive.SubContent>) {
  return (
    <ContextMenuPrimitive.SubContent
      data-slot="context-menu-sub-content"
      data-koru-menu=""
      style={{ transformOrigin: "var(--radix-context-menu-content-transform-origin)", ...style }}
      className={cn(PANEL, "overflow-hidden", className)}
      {...props}
    />
  )
}

export {
  ContextMenu,
  ContextMenuCheckboxItem,
  ContextMenuContent,
  ContextMenuGroup,
  ContextMenuItem,
  ContextMenuLabel,
  ContextMenuPortal,
  ContextMenuRadioGroup,
  ContextMenuRadioItem,
  ContextMenuSeparator,
  ContextMenuShortcut,
  ContextMenuSub,
  ContextMenuSubContent,
  ContextMenuSubTrigger,
  ContextMenuTrigger,
}
