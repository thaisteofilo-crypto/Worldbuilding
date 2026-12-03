"use client"

import * as React from "react"
import { CaretRightIcon, CheckIcon, CircleIcon } from "@phosphor-icons/react"
import { Menubar as MenubarPrimitive } from "radix-ui"

import { cn } from "@/lib/utils"

/*
 * Barra de menus (menubar).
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

/** Barra de menus horizontal, como em aplicativos de mesa. */
function Menubar({ className, ...props }: React.ComponentProps<typeof MenubarPrimitive.Root>) {
  return (
    <MenubarPrimitive.Root
      data-slot="menubar"
      className={cn(
        "flex min-h-12 items-center gap-1 rounded-full border border-mist-200 bg-paper p-1 font-sans",
        className
      )}
      {...props}
    />
  )
}

/** Um menu da barra. */
function MenubarMenu(props: React.ComponentProps<typeof MenubarPrimitive.Menu>) {
  return <MenubarPrimitive.Menu data-slot="menubar-menu" {...props} />
}

/** Botão que abre o menu da barra. */
function MenubarTrigger({ className, ...props }: React.ComponentProps<typeof MenubarPrimitive.Trigger>) {
  return (
    <MenubarPrimitive.Trigger
      data-slot="menubar-trigger"
      className={cn(
        "press inline-flex min-h-11 select-none items-center rounded-full px-4 text-ui font-medium text-ink",
        "hover:bg-mist-50 focus:bg-mist-50 data-[state=open]:bg-mist-200",
        className
      )}
      {...props}
    />
  )
}

/** Painel flutuante dos itens. */
function MenubarContent({
  className,
  style,
  align = "start",
  alignOffset = -4,
  sideOffset = 8,
  ...props
}: React.ComponentProps<typeof MenubarPrimitive.Content>) {
  return (
    <MenubarPrimitive.Portal>
      <MenubarPrimitive.Content
        data-slot="menubar-content"
        data-koru-menu=""
        align={align}
        alignOffset={alignOffset}
        sideOffset={sideOffset}
        style={{ transformOrigin: "var(--radix-menubar-content-transform-origin)", ...style }}
        className={cn(PANEL, "max-h-(--radix-menubar-content-available-height) overflow-y-auto overflow-x-hidden", className)}
        {...props}
      />
    </MenubarPrimitive.Portal>
  )
}

/** Grupo de itens relacionados. */
function MenubarGroup(props: React.ComponentProps<typeof MenubarPrimitive.Group>) {
  return <MenubarPrimitive.Group data-slot="menubar-group" {...props} />
}

/** Portal para renderizar o painel fora da hierarquia do DOM. */
function MenubarPortal(props: React.ComponentProps<typeof MenubarPrimitive.Portal>) {
  return <MenubarPrimitive.Portal data-slot="menubar-portal" {...props} />
}

/** Item selecionável. `variant="destructive"` usa a cor de destaque. */
function MenubarItem({
  className,
  inset,
  variant = "default",
  ...props
}: React.ComponentProps<typeof MenubarPrimitive.Item> & {
  inset?: boolean
  variant?: "default" | "destructive"
}) {
  return (
    <MenubarPrimitive.Item
      data-slot="menubar-item"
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
function MenubarCheckboxItem({
  className,
  children,
  checked,
  ...props
}: React.ComponentProps<typeof MenubarPrimitive.CheckboxItem>) {
  return (
    <MenubarPrimitive.CheckboxItem
      data-slot="menubar-checkbox-item"
      className={cn(ITEM, "pl-10", className)}
      checked={checked}
      {...props}
    >
      <span className="pointer-events-none absolute left-4 flex size-4 items-center justify-center">
        <MenubarPrimitive.ItemIndicator>
          <CheckIcon weight="bold" className="size-4" />
        </MenubarPrimitive.ItemIndicator>
      </span>
      {children}
    </MenubarPrimitive.CheckboxItem>
  )
}

/** Grupo de itens de escolha única. */
function MenubarRadioGroup(props: React.ComponentProps<typeof MenubarPrimitive.RadioGroup>) {
  return <MenubarPrimitive.RadioGroup data-slot="menubar-radio-group" {...props} />
}

/** Item de escolha única, com ponto de seleção. */
function MenubarRadioItem({
  className,
  children,
  ...props
}: React.ComponentProps<typeof MenubarPrimitive.RadioItem>) {
  return (
    <MenubarPrimitive.RadioItem data-slot="menubar-radio-item" className={cn(ITEM, "pl-10", className)} {...props}>
      <span className="pointer-events-none absolute left-4 flex size-4 items-center justify-center">
        <MenubarPrimitive.ItemIndicator>
          <CircleIcon weight="fill" className="size-2" />
        </MenubarPrimitive.ItemIndicator>
      </span>
      {children}
    </MenubarPrimitive.RadioItem>
  )
}

/** Rótulo não interativo de um grupo. */
function MenubarLabel({
  className,
  inset,
  ...props
}: React.ComponentProps<typeof MenubarPrimitive.Label> & { inset?: boolean }) {
  return (
    <MenubarPrimitive.Label
      data-slot="menubar-label"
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
function MenubarSeparator({ className, ...props }: React.ComponentProps<typeof MenubarPrimitive.Separator>) {
  return (
    <MenubarPrimitive.Separator
      data-slot="menubar-separator"
      className={cn("-mx-1 my-1 h-px bg-mist-200", className)}
      {...props}
    />
  )
}

/** Atalho de teclado ao lado do item. */
function MenubarShortcut({ className, ...props }: React.ComponentProps<"span">) {
  return (
    <span
      data-slot="menubar-shortcut"
      className={cn("ml-auto font-sans text-caption tracking-widest text-ink-muted", className)}
      {...props}
    />
  )
}

/** Submenu. */
function MenubarSub(props: React.ComponentProps<typeof MenubarPrimitive.Sub>) {
  return <MenubarPrimitive.Sub data-slot="menubar-sub" {...props} />
}

/** Item que abre um submenu. */
function MenubarSubTrigger({
  className,
  inset,
  children,
  ...props
}: React.ComponentProps<typeof MenubarPrimitive.SubTrigger> & { inset?: boolean }) {
  return (
    <MenubarPrimitive.SubTrigger
      data-slot="menubar-sub-trigger"
      data-inset={inset}
      className={cn(ITEM, "data-[inset]:pl-10 data-[state=open]:bg-mist-50", className)}
      {...props}
    >
      {children}
      <CaretRightIcon weight="bold" className="ml-auto" />
    </MenubarPrimitive.SubTrigger>
  )
}

/** Painel do submenu. */
function MenubarSubContent({
  className,
  style,
  ...props
}: React.ComponentProps<typeof MenubarPrimitive.SubContent>) {
  return (
    <MenubarPrimitive.SubContent
      data-slot="menubar-sub-content"
      data-koru-menu=""
      style={{ transformOrigin: "var(--radix-menubar-content-transform-origin)", ...style }}
      className={cn(PANEL, "overflow-hidden", className)}
      {...props}
    />
  )
}

export {
  Menubar,
  MenubarCheckboxItem,
  MenubarContent,
  MenubarGroup,
  MenubarItem,
  MenubarLabel,
  MenubarMenu,
  MenubarPortal,
  MenubarRadioGroup,
  MenubarRadioItem,
  MenubarSeparator,
  MenubarShortcut,
  MenubarSub,
  MenubarSubContent,
  MenubarSubTrigger,
  MenubarTrigger,
}
