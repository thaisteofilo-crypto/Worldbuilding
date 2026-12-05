"use client"

import * as React from "react"
import { DropdownMenu as DropdownMenuPrimitive } from "radix-ui"

import { useInertBackground } from "@/hooks/use-inert-background"
import { cn } from "@/lib/utils"
import {
  MENU_ACTION_ITEM,
  MENU_CHECKABLE_ITEM,
  MENU_ITEM,
  MENU_LABEL,
  MENU_PANEL,
  MENU_SEPARATOR,
  MENU_SHORTCUT,
  MENU_SUB_TRIGGER,
  MenuCheckMark,
  MenuIndicatorSlot,
  MenuRadioDot,
  MenuSubCaret,
} from "@/components/ui/menu-base"

/*
 * Menu suspenso sobre Radix DropdownMenu: navegação por teclado, tipo-ahead,
 * submenus, itens de marca e de escolha única. Painel, item e rótulo vêm de
 * menu-base (iguais em ContextMenu e Menubar). Entrada e saída por
 * data-motion="menu" (tokens/base.css): cresce do gatilho, sem keyframes.
 */

/** Menu aberto por um botão, com navegação por teclado. */
// Modal (padrão do Radix): o fundo ganha aria-hidden, mas o gatilho focável
// fica lá dentro; `inert` (como nos diálogos) tira o fundo do foco também.
const DropdownMenuModalContext = React.createContext(true)

function DropdownMenu({ modal = true, ...props }: React.ComponentProps<typeof DropdownMenuPrimitive.Root>) {
  return (
    <DropdownMenuModalContext.Provider value={modal}>
      <DropdownMenuPrimitive.Root data-slot="dropdown-menu" modal={modal} {...props} />
    </DropdownMenuModalContext.Provider>
  )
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
  ref,
  ...props
}: React.ComponentProps<typeof DropdownMenuPrimitive.Content>) {
  const modal = React.useContext(DropdownMenuModalContext)
  const inertRef = useInertBackground<HTMLDivElement>(ref)
  return (
    <DropdownMenuPrimitive.Portal>
      <DropdownMenuPrimitive.Content
        ref={modal ? inertRef : ref}
        data-slot="dropdown-menu-content"
        data-motion="menu"
        sideOffset={sideOffset}
        style={{ transformOrigin: "var(--radix-dropdown-menu-content-transform-origin)", ...style }}
        className={cn(
          MENU_PANEL,
          "max-h-(--radix-dropdown-menu-content-available-height) overflow-y-auto overflow-x-hidden",
          className
        )}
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

/** Item selecionável. `variant="destructive"` usa a cor destrutiva. */
function DropdownMenuItem({
  className,
  inset,
  variant = "primary",
  ...props
}: React.ComponentProps<typeof DropdownMenuPrimitive.Item> & {
  inset?: boolean
  variant?: "primary" | "destructive"
}) {
  return (
    <DropdownMenuPrimitive.Item
      data-slot="dropdown-menu-item"
      data-inset={inset}
      data-variant={variant}
      className={cn(MENU_ITEM, MENU_ACTION_ITEM, className)}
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
      className={cn(MENU_ITEM, MENU_CHECKABLE_ITEM, className)}
      checked={checked}
      {...props}
    >
      <MenuIndicatorSlot>
        <DropdownMenuPrimitive.ItemIndicator>
          <MenuCheckMark />
        </DropdownMenuPrimitive.ItemIndicator>
      </MenuIndicatorSlot>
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
    <DropdownMenuPrimitive.RadioItem
      data-slot="dropdown-menu-radio-item"
      className={cn(MENU_ITEM, MENU_CHECKABLE_ITEM, className)}
      {...props}
    >
      <MenuIndicatorSlot>
        <DropdownMenuPrimitive.ItemIndicator>
          <MenuRadioDot />
        </DropdownMenuPrimitive.ItemIndicator>
      </MenuIndicatorSlot>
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
      className={cn(MENU_LABEL, className)}
      {...props}
    />
  )
}

/** Fio entre grupos de itens. */
function DropdownMenuSeparator({ className, ...props }: React.ComponentProps<typeof DropdownMenuPrimitive.Separator>) {
  return (
    <DropdownMenuPrimitive.Separator
      data-slot="dropdown-menu-separator"
      className={cn(MENU_SEPARATOR, className)}
      {...props}
    />
  )
}

/** Atalho de teclado ao lado do item. */
function DropdownMenuShortcut({ className, ...props }: React.ComponentProps<"span">) {
  return <span data-slot="dropdown-menu-shortcut" className={cn(MENU_SHORTCUT, className)} {...props} />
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
      className={cn(MENU_ITEM, MENU_SUB_TRIGGER, className)}
      {...props}
    >
      {children}
      <MenuSubCaret />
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
      data-motion="menu"
      style={{ transformOrigin: "var(--radix-dropdown-menu-content-transform-origin)", ...style }}
      className={cn(MENU_PANEL, "overflow-hidden", className)}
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
