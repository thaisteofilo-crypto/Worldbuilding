"use client"

import * as React from "react"
import { Drawer as DrawerPrimitive } from "vaul"

import { useInertBackground } from "@/components/ui/use-inert-background"
import { cn } from "@/lib/utils"

/*
 * Gaveta arrastável sobre Vaul (que usa Radix Dialog por baixo: role=dialog,
 * foco preso, Esc fecha, foco volta ao gatilho). Estrutura do
 * @overlens/legacy-components/core/drawer (Header, Footer, Title,
 * Description, alça, grupo/rótulo/item/separador de menu); direções por
 * `direction` do Vaul (bottom é o padrão).
 * Visual igual ao Sheet do Korú: papel, véu de areia com blur de 2px
 * (`bg-overlay`), raio de 24px só nos cantos livres (FORM-02), sombra de
 * sheet, safe-area. O movimento é do Vaul (arrasto com inércia, JS); o véu
 * é pelo transition do Vaul, sem animate-in/out. Vaul exige DrawerTitle
 * (pode ser sr-only). Itens de menu têm 44px de altura e são pílula
 * (A11Y-01); item desabilitado usa fio tracejado, sem opacity (IDV-03).
 * Fundo `inert` enquanto aberta (useInertBackground, A11Y-05), como Dialog
 * e Sheet: além do aria-hidden do Vaul, fecha clique e busca no fundo.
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
  return (
    <DrawerPrimitive.Overlay
      data-slot="drawer-overlay"
      className={cn("fixed inset-0 z-50 bg-overlay backdrop-blur-[2px]", className)}
      {...props}
    />
  )
}

function DrawerContent({ className, children, ...props }: React.ComponentProps<typeof DrawerPrimitive.Content>) {
  const ref = useInertBackground<HTMLDivElement>()
  return (
    <DrawerPortal>
      <DrawerOverlay />
      <DrawerPrimitive.Content
        ref={ref}
        data-slot="drawer-content"
        className={cn(
          "group/drawer-content fixed z-50 flex h-auto flex-col bg-paper text-ink shadow-sheet",
          "data-[vaul-drawer-direction=top]:inset-x-0 data-[vaul-drawer-direction=top]:top-0 data-[vaul-drawer-direction=top]:mb-24 data-[vaul-drawer-direction=top]:max-h-[85dvh] data-[vaul-drawer-direction=top]:rounded-b-lg data-[vaul-drawer-direction=top]:pb-[max(18px,env(safe-area-inset-bottom))]",
          "data-[vaul-drawer-direction=bottom]:inset-x-0 data-[vaul-drawer-direction=bottom]:bottom-0 data-[vaul-drawer-direction=bottom]:mt-24 data-[vaul-drawer-direction=bottom]:max-h-[85dvh] data-[vaul-drawer-direction=bottom]:rounded-t-lg data-[vaul-drawer-direction=bottom]:pb-[max(18px,env(safe-area-inset-bottom))]",
          "data-[vaul-drawer-direction=right]:inset-y-0 data-[vaul-drawer-direction=right]:right-0 data-[vaul-drawer-direction=right]:w-[min(85vw,24rem)] data-[vaul-drawer-direction=right]:rounded-l-lg data-[vaul-drawer-direction=right]:pb-[max(18px,env(safe-area-inset-bottom))]",
          "data-[vaul-drawer-direction=left]:inset-y-0 data-[vaul-drawer-direction=left]:left-0 data-[vaul-drawer-direction=left]:w-[min(85vw,24rem)] data-[vaul-drawer-direction=left]:rounded-r-lg data-[vaul-drawer-direction=left]:pb-[max(18px,env(safe-area-inset-bottom))]",
          className
        )}
        {...props}
      >
        {/* Alça de arrasto (só na gaveta de baixo; é decorativa, o arrasto vale no painel todo). */}
        <div
          aria-hidden="true"
          className="mx-auto mb-2 mt-3 hidden h-1 w-[100px] shrink-0 rounded-full bg-ink-muted group-data-[vaul-drawer-direction=bottom]/drawer-content:block"
        />
        {children}
        <div
          aria-hidden="true"
          className="mx-auto mb-3 mt-2 hidden h-1 w-[100px] shrink-0 rounded-full bg-ink-muted group-data-[vaul-drawer-direction=top]/drawer-content:block"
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
        "flex flex-col gap-1 px-[18px] pt-3 group-data-[vaul-drawer-direction=bottom]/drawer-content:text-center md:text-left",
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
        "mt-auto flex flex-col-reverse gap-2.5 px-[18px] pt-4 sm:flex-row sm:justify-end group-data-[vaul-drawer-direction=top]/drawer-content:sm:justify-center",
        className
      )}
      {...props}
    />
  )
}

function DrawerTitle({ className, ...props }: React.ComponentProps<typeof DrawerPrimitive.Title>) {
  return (
    <DrawerPrimitive.Title
      data-slot="drawer-title"
      className={cn("font-sans text-ui font-bold uppercase tracking-[0.14em]", className)}
      {...props}
    />
  )
}

function DrawerDescription({ className, ...props }: React.ComponentProps<typeof DrawerPrimitive.Description>) {
  return <DrawerPrimitive.Description data-slot="drawer-description" className={cn("text-ui", className)} {...props} />
}

/* Grupo de itens de menu dentro da gaveta. */
function DrawerMenuGroup({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="drawer-menu-group" className={cn("flex flex-col gap-1 px-2", className)} {...props} />
}

/* Rótulo não interativo de um grupo. */
function DrawerMenuLabel({ className, ...props }: React.ComponentProps<"span">) {
  return (
    <span
      data-slot="drawer-menu-label"
      className={cn("px-4 py-2 font-sans text-caption uppercase tracking-[0.2em] text-ink-muted", className)}
      {...props}
    />
  )
}

/* Item de menu: pílula de 44px. Ativo = mist-100 e negrito; `variant="destaque"`
   troca o texto para a cor de destaque (ação que remove). */
function DrawerMenuItem({
  className,
  isActive = false,
  variant = "default",
  ...props
}: React.ComponentProps<"button"> & {
  isActive?: boolean
  variant?: "default" | "destaque"
}) {
  return (
    <button
      data-slot="drawer-menu-item"
      data-variant={variant}
      data-active={isActive}
      aria-current={isActive ? "true" : undefined}
      type="button"
      className={cn(
        "press flex min-h-11 w-full items-center gap-2 rounded-full border border-transparent px-4 text-left text-ui text-ink",
        "hover:bg-mist-50 active:bg-mist-100",
        "data-[active=true]:bg-mist-100 data-[active=true]:font-bold",
        "data-[variant=destaque]:text-destaque",
        "disabled:cursor-not-allowed disabled:border-dashed disabled:border-ink disabled:hover:bg-transparent",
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
      className={cn("my-1 h-px bg-mist-200", className)}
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
