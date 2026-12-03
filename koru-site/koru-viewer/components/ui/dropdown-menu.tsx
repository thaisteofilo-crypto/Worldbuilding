"use client"

import * as React from "react"
import { CaretRightIcon, CheckIcon, CircleIcon } from "@phosphor-icons/react"
import { DropdownMenu as DropdownMenuPrimitive } from "radix-ui"

import { cn } from "@/lib/utils"

/*
 * Menu suspenso (dropdown-menu).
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

/** Menu aberto por um botão, com navegação por teclado. */
function DropdownMenu(props: React.ComponentProps<typeof DropdownMenuPrimitive.Root>) {
  return <DropdownMenuPrimitive.Root data-slot="dropdown-menu" {...props} />
}

/** Elemento que abre e fecha o menu. */
function DropdownMenuTrigger(props: React.ComponentProps<typeof DropdownMenuPrimitive.Trigger>) {
  return <DropdownMenuPrimitive.Trigger data-slot="dropdown-menu-trigger" {...props} />
}

/** Painel flutuante dos itens. */
function DropdownMenuContent({
  className,
  style,
  sideOffset = 4,
  ...props
}: React.ComponentProps<typeof DropdownMenuPrimitive.Content>) {
  return (
    <DropdownMenuPrimitive.Portal>
      <DropdownMenuPrimitive.Content
        data-slot="dropdown-menu-content"
        data-koru-menu=""
        sideOffset={sideOffset}
        style={{ transformOrigin: "var(--radix-dropdown-menu-content-transform-origin)", ...style }}
        className={cn(PANEL, "max-h-(--radix-dropdown-menu-content-available-height) overflow-y-auto overflow-x-hidden", className)}
        {...props}
      />
    </DropdownMenuPrimitive.Portal>
  )
}

/** Grupo de itens relacionados. */
function DropdownMenuGroup(props: React.ComponentProps<typeof DropdownMenuPrimitive.Group>) {
  return <DropdownMenuPrimitive.Group data-slot="dropdown-menu-group" {...props} />
}

/** Portal para renderizar o painel fora da hierarquia do DOM. */
function DropdownMenuPortal(props: React.ComponentProps<typeof DropdownMenuPrimitive.Portal>) {
  return <DropdownMenuPrimitive.Portal data-slot="dropdown-menu-portal" {...props} />
}

/** Item selecionável. `variant="destructive"` usa a cor de destaque. */
function DropdownMenuItem({
  className,
  inset,
  variant = "default",
  ...props
}: React.ComponentProps<typeof DropdownMenuPrimitive.Item> & {
  inset?: boolean
  variant?: "default" | "destructive"
}) {
  return (
    <DropdownMenuPrimitive.Item
      data-slot="dropdown-menu-item"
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
function DropdownMenuCheckboxItem({
  className,
  children,
  checked,
  ...props
}: React.ComponentProps<typeof DropdownMenuPrimitive.CheckboxItem>) {
  return (
    <DropdownMenuPrimitive.CheckboxItem
      data-slot="dropdown-menu-checkbox-item"
      className={cn(ITEM, "pl-10", className)}
      checked={checked}
      {...props}
    >
      <span className="pointer-events-none absolute left-4 flex size-4 items-center justify-center">
        <DropdownMenuPrimitive.ItemIndicator>
          <CheckIcon weight="bold" className="size-4" />
        </DropdownMenuPrimitive.ItemIndicator>
      </span>
      {children}
    </DropdownMenuPrimitive.CheckboxItem>
  )
}

/** Grupo de itens de escolha única. */
function DropdownMenuRadioGroup(props: React.ComponentProps<typeof DropdownMenuPrimitive.RadioGroup>) {
  return <DropdownMenuPrimitive.RadioGroup data-slot="dropdown-menu-radio-group" {...props} />
}

/** Item de escolha única, com ponto de seleção. */
function DropdownMenuRadioItem({
  className,
  children,
  ...props
}: React.ComponentProps<typeof DropdownMenuPrimitive.RadioItem>) {
  return (
    <DropdownMenuPrimitive.RadioItem data-slot="dropdown-menu-radio-item" className={cn(ITEM, "pl-10", className)} {...props}>
      <span className="pointer-events-none absolute left-4 flex size-4 items-center justify-center">
        <DropdownMenuPrimitive.ItemIndicator>
          <CircleIcon weight="fill" className="size-2" />
        </DropdownMenuPrimitive.ItemIndicator>
      </span>
      {children}
    </DropdownMenuPrimitive.RadioItem>
  )
}

/** Rótulo não interativo de um grupo. */
function DropdownMenuLabel({
  className,
  inset,
  ...props
}: React.ComponentProps<typeof DropdownMenuPrimitive.Label> & { inset?: boolean }) {
  return (
    <DropdownMenuPrimitive.Label
      data-slot="dropdown-menu-label"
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
function DropdownMenuSeparator({ className, ...props }: React.ComponentProps<typeof DropdownMenuPrimitive.Separator>) {
  return (
    <DropdownMenuPrimitive.Separator
      data-slot="dropdown-menu-separator"
      className={cn("-mx-1 my-1 h-px bg-mist-200", className)}
      {...props}
    />
  )
}

/** Atalho de teclado ao lado do item. */
function DropdownMenuShortcut({ className, ...props }: React.ComponentProps<"span">) {
  return (
    <span
      data-slot="dropdown-menu-shortcut"
      className={cn("ml-auto font-sans text-caption tracking-widest text-ink-muted", className)}
      {...props}
    />
  )
}

/** Submenu. */
function DropdownMenuSub(props: React.ComponentProps<typeof DropdownMenuPrimitive.Sub>) {
  return <DropdownMenuPrimitive.Sub data-slot="dropdown-menu-sub" {...props} />
}

/** Item que abre um submenu. */
function DropdownMenuSubTrigger({
  className,
  inset,
  children,
  ...props
}: React.ComponentProps<typeof DropdownMenuPrimitive.SubTrigger> & { inset?: boolean }) {
  return (
    <DropdownMenuPrimitive.SubTrigger
      data-slot="dropdown-menu-sub-trigger"
      data-inset={inset}
      className={cn(ITEM, "data-[inset]:pl-10 data-[state=open]:bg-mist-50", className)}
      {...props}
    >
      {children}
      <CaretRightIcon weight="bold" className="ml-auto" />
    </DropdownMenuPrimitive.SubTrigger>
  )
}

/** Painel do submenu. */
function DropdownMenuSubContent({
  className,
  style,
  ...props
}: React.ComponentProps<typeof DropdownMenuPrimitive.SubContent>) {
  return (
    <DropdownMenuPrimitive.SubContent
      data-slot="dropdown-menu-sub-content"
      data-koru-menu=""
      style={{ transformOrigin: "var(--radix-dropdown-menu-content-transform-origin)", ...style }}
      className={cn(PANEL, "overflow-hidden", className)}
      {...props}
    />
  )
}

export {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuPortal,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
}
