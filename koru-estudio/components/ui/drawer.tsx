"use client"

import * as React from "react"
import { Drawer as DrawerPrimitive } from "vaul"

import { useInertBackground } from "@/hooks/use-inert-background"
import { cn } from "@/lib/utils"
import {
  SHEET_DESCRIPTION,
  SHEET_SURFACE,
  SHEET_TITLE,
  SHEET_VEIL,
} from "@/components/ui/sheet-base"

/*
 * Gaveta arrastável sobre Vaul (que usa Radix Dialog por baixo: role=dialog,
 * foco preso, Esc fecha, foco volta ao gatilho). Direções por `direction` do
 * Vaul (bottom é o padrão). Visual igual ao Sheet (base compartilhada em
 * sheet-base): véu com blur leve, raio só nos cantos livres, área segura.
 * O movimento é do Vaul (arrasto com inércia, em JS), por isso não usa
 * data-motion. Vaul exige DrawerTitle (pode ser sr-only).
 * Itens de menu têm 44px de altura e são pílula; item desabilitado usa fio
 * tracejado, sem opacity. Fundo `inert` enquanto aberta: além do aria-hidden
 * do Vaul, fecha clique e busca no fundo.
 */

function Drawer(props: React.ComponentProps<typeof DrawerPrimitive.Root>) {
  return <DrawerPrimitive.Root data-slot="drawer" {...props} />
}

function DrawerTrigger(props: React.ComponentProps<typeof DrawerPrimitive.Trigger>) {
  return <DrawerPrimitive.Trigger data-slot="drawer-trigger" {...props} />
}

function DrawerPortal(props: React.ComponentProps<typeof DrawerPrimitive.Portal>) {
  return <DrawerPrimitive.Portal data-slot="drawer-portal" {...props} />
}

function DrawerClose(props: React.ComponentProps<typeof DrawerPrimitive.Close>) {
  return <DrawerPrimitive.Close data-slot="drawer-close" {...props} />
}

function DrawerOverlay({ className, ...props }: React.ComponentProps<typeof DrawerPrimitive.Overlay>) {
  return <DrawerPrimitive.Overlay data-slot="drawer-overlay" className={cn(SHEET_VEIL, className)} {...props} />
}

const HANDLE =
  "mx-auto hidden h-1 w-(--drawer-handle-width) shrink-0 rounded-pill bg-muted-foreground"

function DrawerContent({
  className,
  children,
  ref,
  ...props
}: React.ComponentProps<typeof DrawerPrimitive.Content>) {
  const inertRef = useInertBackground<HTMLDivElement>(ref)
  return (
    <DrawerPortal>
      <DrawerOverlay />
      <DrawerPrimitive.Content
        ref={inertRef}
        data-slot="drawer-content"
        className={cn(
          "group/drawer-content fixed flex h-auto flex-col",
          SHEET_SURFACE,
          "data-[vaul-drawer-direction=top]:inset-x-0 data-[vaul-drawer-direction=top]:top-0 data-[vaul-drawer-direction=top]:mb-24 data-[vaul-drawer-direction=top]:max-h-(--sheet-max-height) data-[vaul-drawer-direction=top]:rounded-b-sheet data-[vaul-drawer-direction=top]:pb-(--sheet-safe-bottom)",
          "data-[vaul-drawer-direction=bottom]:inset-x-0 data-[vaul-drawer-direction=bottom]:bottom-0 data-[vaul-drawer-direction=bottom]:mt-24 data-[vaul-drawer-direction=bottom]:max-h-(--sheet-max-height) data-[vaul-drawer-direction=bottom]:rounded-t-sheet data-[vaul-drawer-direction=bottom]:pb-(--sheet-safe-bottom)",
          "data-[vaul-drawer-direction=right]:inset-y-0 data-[vaul-drawer-direction=right]:right-0 data-[vaul-drawer-direction=right]:w-(--sheet-side-width) data-[vaul-drawer-direction=right]:rounded-l-sheet data-[vaul-drawer-direction=right]:pb-(--sheet-safe-bottom)",
          "data-[vaul-drawer-direction=left]:inset-y-0 data-[vaul-drawer-direction=left]:left-0 data-[vaul-drawer-direction=left]:w-(--sheet-side-width) data-[vaul-drawer-direction=left]:rounded-r-sheet data-[vaul-drawer-direction=left]:pb-(--sheet-safe-bottom)",
          className
        )}
        {...props}
      >
        {/* Alça de arrasto (só na gaveta de baixo; é decorativa, o arrasto vale no painel todo). */}
        <div
          aria-hidden="true"
          className={cn(HANDLE, "mb-2 mt-3 group-data-[vaul-drawer-direction=bottom]/drawer-content:block")}
        />
        {children}
        <div
          aria-hidden="true"
          className={cn(HANDLE, "mb-3 mt-2 group-data-[vaul-drawer-direction=top]/drawer-content:block")}
        />
      </DrawerPrimitive.Content>
    </DrawerPortal>
  )
}

function DrawerHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="drawer-header"
      className={cn(
        "flex flex-col gap-1 px-gutter pt-3 group-data-[vaul-drawer-direction=bottom]/drawer-content:text-center md:text-left",
        className
      )}
      {...props}
    />
  )
}

function DrawerFooter({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="drawer-footer"
      className={cn(
        "mt-auto flex flex-col-reverse gap-2.5 px-gutter pt-4 sm:flex-row sm:justify-end group-data-[vaul-drawer-direction=top]/drawer-content:sm:justify-center",
        className
      )}
      {...props}
    />
  )
}

function DrawerTitle({ className, ...props }: React.ComponentProps<typeof DrawerPrimitive.Title>) {
  return <DrawerPrimitive.Title data-slot="drawer-title" className={cn(SHEET_TITLE, className)} {...props} />
}

function DrawerDescription({ className, ...props }: React.ComponentProps<typeof DrawerPrimitive.Description>) {
  return (
    <DrawerPrimitive.Description
      data-slot="drawer-description"
      className={cn(SHEET_DESCRIPTION, className)}
      {...props}
    />
  )
}

/** Grupo de itens de menu dentro da gaveta. */
function DrawerMenuGroup({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="drawer-menu-group" className={cn("flex flex-col gap-1 px-2", className)} {...props} />
}

/** Rótulo não interativo de um grupo. */
function DrawerMenuLabel({ className, ...props }: React.ComponentProps<"span">) {
  return (
    <span
      data-slot="drawer-menu-label"
      className={cn(
        "px-4 py-2 font-sans text-caption uppercase tracking-(--drawer-label-tracking) text-muted-foreground",
        className
      )}
      {...props}
    />
  )
}

/* Item de menu: pílula de 44px. Ativo = fundo suave e negrito;
   `variant="destructive"` troca o texto para a cor destrutiva (ação que remove). */
function DrawerMenuItem({
  className,
  active = false,
  variant = "primary",
  ...props
}: React.ComponentProps<"button"> & {
  active?: boolean
  variant?: "primary" | "destructive"
}) {
  return (
    <button
      data-slot="drawer-menu-item"
      data-variant={variant}
      data-active={active}
      aria-current={active ? "true" : undefined}
      type="button"
      className={cn(
        "press focus-ring flex min-h-11 w-full items-center gap-2 rounded-pill border border-transparent px-4 text-left text-ui text-foreground",
        "hover:bg-surface-hover active:bg-surface",
        "data-[active=true]:bg-surface data-[active=true]:font-bold",
        "data-[variant=destructive]:text-destructive",
        "disabled:cursor-not-allowed disabled:border-dashed disabled:border-border disabled:hover:bg-transparent",
        "[&>svg]:pointer-events-none [&>svg]:size-5 [&>svg]:shrink-0 [&>span:last-child]:truncate",
        className
      )}
      {...props}
    />
  )
}

function DrawerMenuSeparator({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="drawer-menu-separator"
      role="separator"
      className={cn("my-1 h-px bg-border-subtle", className)}
      {...props}
    />
  )
}

export {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerMenuGroup,
  DrawerMenuItem,
  DrawerMenuLabel,
  DrawerMenuSeparator,
  DrawerOverlay,
  DrawerPortal,
  DrawerTitle,
  DrawerTrigger,
}
