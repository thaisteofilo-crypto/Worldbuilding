import * as React from "react"
import { CaretRightIcon, CheckIcon, CircleIcon } from "@phosphor-icons/react"

/*
 * Base compartilhada dos menus (DropdownMenu, ContextMenu, Menubar) e dos
 * painéis flutuantes (Popover, HoverCard). Arquivo interno: cada menu mantém
 * a própria API e só importa daqui as classes e os pequenos pedaços de JSX
 * que não dependem do Radix.
 *
 * Painéis ficam em z-popover (acima do modal, porque menus nascem dentro de
 * diálogos). Item desabilitado usa fio tracejado em vez de opacidade.
 */

/** Painel flutuante: fio suave, raio de painel, sombra flutuante. */
export const FLOATING_PANEL =
  "z-popover rounded-panel border border-border-subtle bg-background font-sans text-ui text-foreground shadow-floating"

/** Painel de menu: painel flutuante com largura mínima e respiro de 4px. */
export const MENU_PANEL = `${FLOATING_PANEL} min-w-(--menu-min-width) p-1`

/** Item em pílula de 44px com realce no foco e no hover do teclado. */
export const MENU_ITEM =
  "focus-ring relative flex min-h-11 cursor-default select-none items-center gap-2 rounded-pill border border-transparent px-4 text-ui " +
  "focus:bg-surface-hover data-[highlighted]:bg-surface-hover " +
  "data-[disabled]:pointer-events-none data-[disabled]:border-dashed data-[disabled]:border-muted-foreground data-[disabled]:text-muted-foreground " +
  "[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-5 [&_svg:not([class*='text-'])]:text-muted-foreground"

/** Item comum: recuo opcional e variante destrutiva. */
export const MENU_ACTION_ITEM =
  "data-[inset]:pl-10 data-[variant=destructive]:text-destructive data-[variant=destructive]:[&_svg]:text-destructive"

/** Item com marca de seleção à esquerda. */
export const MENU_CHECKABLE_ITEM = "pl-10"

/** Item que abre submenu. */
export const MENU_SUB_TRIGGER = "data-[inset]:pl-10 data-[state=open]:bg-surface-hover"

export const MENU_LABEL =
  "px-4 py-2 font-sans text-caption font-medium uppercase tracking-(--menu-label-tracking) text-muted-foreground data-[inset]:pl-10"

export const MENU_SEPARATOR = "-mx-1 my-1 h-px bg-border-subtle"

export const MENU_SHORTCUT = "ml-auto font-sans text-caption tracking-widest text-muted-foreground"

/** Caixa onde fica a marca de seleção (dentro de um ItemIndicator do Radix). */
export function MenuIndicatorSlot({ children }: { children: React.ReactNode }) {
  return <span className="pointer-events-none absolute left-4 flex size-4 items-center justify-center">{children}</span>
}

export function MenuCheckMark() {
  return <CheckIcon weight="bold" className="size-4" />
}

export function MenuRadioDot() {
  return <CircleIcon weight="fill" className="size-2" />
}

export function MenuSubCaret() {
  return <CaretRightIcon weight="bold" className="ml-auto" />
}
