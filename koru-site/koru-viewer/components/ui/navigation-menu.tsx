"use client"

import * as React from "react"
import { CaretDownIcon } from "@phosphor-icons/react"
import { NavigationMenu as NavigationMenuPrimitive } from "radix-ui"
import { cva } from "class-variance-authority"

import { cn } from "@/lib/utils"

/*
 * Navegação com painéis (navigation-menu). Estrutura do legacy-components
 * (Root com `viewport`, List, Item, Trigger, Content, Viewport, Link,
 * Indicator, navigationMenuTriggerStyle). Trocas: gatilho em pílula de 44px
 * (hover mist-100, aberto mist-200); painel e viewport papel com fio
 * mist-200, raio 12px e shadow-float; link em pílula com realce mist-50;
 * sem `transition-all` e sem tw-animate. O viewport (e o painel sem
 * viewport) entram por `data-koru-menu` (0.96 → 1 em 200ms ease-out); a
 * troca entre painéis fica por conta do viewport. Sem anel de foco:
 * o contorno vem da base (A11Y-03).
 */

const ViewportContext = React.createContext(true)

function NavigationMenu({
  className,
  children,
  viewport = true,
  ...props
}: React.ComponentProps<typeof NavigationMenuPrimitive.Root> & { viewport?: boolean }) {
  return (
    <ViewportContext.Provider value={viewport}>
    <NavigationMenuPrimitive.Root
      data-slot="navigation-menu"
      data-viewport={viewport}
      className={cn("group/navigation-menu relative flex max-w-max flex-1 items-center justify-center", className)}
      {...props}
    >
      {children}
      {viewport && <NavigationMenuViewport />}
    </NavigationMenuPrimitive.Root>
    </ViewportContext.Provider>
  )
}

function NavigationMenuList({ className, ...props }: React.ComponentProps<typeof NavigationMenuPrimitive.List>) {
  return (
    <NavigationMenuPrimitive.List
      data-slot="navigation-menu-list"
      className={cn("group flex flex-1 list-none items-center justify-center gap-1", className)}
      {...props}
    />
  )
}

function NavigationMenuItem({ className, ...props }: React.ComponentProps<typeof NavigationMenuPrimitive.Item>) {
  return <NavigationMenuPrimitive.Item data-slot="navigation-menu-item" className={cn("relative", className)} {...props} />
}

/** Estilo do gatilho, reaproveitável em links de nível superior. */
const navigationMenuTriggerStyle = cva(
  [
    "press centro-otico group inline-flex min-h-11 w-max items-center justify-center rounded-full bg-paper px-4 font-sans text-ui font-medium text-ink",
    "hover:bg-mist-100 focus:bg-mist-100 data-[state=open]:bg-mist-200 data-[active=true]:bg-mist-200",
    "disabled:pointer-events-none disabled:border disabled:border-dashed disabled:border-ink-muted disabled:text-ink-muted",
  ].join(" ")
)

function NavigationMenuTrigger({
  className,
  children,
  ...props
}: React.ComponentProps<typeof NavigationMenuPrimitive.Trigger>) {
  return (
    <NavigationMenuPrimitive.Trigger
      data-slot="navigation-menu-trigger"
      className={cn(navigationMenuTriggerStyle(), "group", className)}
      {...props}
    >
      {children}{" "}
      <CaretDownIcon
        className="relative top-px ml-1 size-4 transition-transform duration-base ease-out group-data-[state=open]:rotate-180 motion-reduce:transition-none"
        weight="bold"
        aria-hidden="true"
      />
    </NavigationMenuPrimitive.Trigger>
  )
}

function NavigationMenuContent({ className, ...props }: React.ComponentProps<typeof NavigationMenuPrimitive.Content>) {
  const comViewport = React.useContext(ViewportContext)
  return (
    <NavigationMenuPrimitive.Content
      data-slot="navigation-menu-content"
      data-koru-menu={comViewport ? undefined : ""}
      className={cn(
        "top-0 left-0 w-full p-1 md:absolute md:w-auto",
        "group-data-[viewport=false]/navigation-menu:absolute group-data-[viewport=false]/navigation-menu:top-full group-data-[viewport=false]/navigation-menu:left-0 group-data-[viewport=false]/navigation-menu:mt-2",
        "group-data-[viewport=false]/navigation-menu:rounded-md group-data-[viewport=false]/navigation-menu:border group-data-[viewport=false]/navigation-menu:border-mist-200 group-data-[viewport=false]/navigation-menu:bg-paper group-data-[viewport=false]/navigation-menu:text-ink group-data-[viewport=false]/navigation-menu:shadow-float",
        className
      )}
      {...props}
    />
  )
}

function NavigationMenuViewport({ className, ...props }: React.ComponentProps<typeof NavigationMenuPrimitive.Viewport>) {
  return (
    <div className="absolute top-full left-0 isolate z-50 flex justify-center">
      <NavigationMenuPrimitive.Viewport
        data-slot="navigation-menu-viewport"
        data-koru-menu=""
        style={{ transformOrigin: "top center" }}
        className={cn(
          "relative mt-2 h-(--radix-navigation-menu-viewport-height) w-full overflow-hidden rounded-md border border-mist-200 bg-paper text-ink shadow-float md:w-(--radix-navigation-menu-viewport-width)",
          className
        )}
        {...props}
      />
    </div>
  )
}

function NavigationMenuLink({ className, ...props }: React.ComponentProps<typeof NavigationMenuPrimitive.Link>) {
  return (
    <NavigationMenuPrimitive.Link
      data-slot="navigation-menu-link"
      className={cn(
        "flex min-h-11 flex-col justify-center gap-1 rounded-full px-4 py-2 font-sans text-ui text-ink transition-colors",
        "hover:bg-mist-50 focus:bg-mist-50 data-[active=true]:bg-mist-100 data-[active=true]:hover:bg-mist-50",
        "[&_svg:not([class*='text-'])]:text-ink-muted [&_svg:not([class*='size-'])]:size-5",
        className
      )}
      {...props}
    />
  )
}

function NavigationMenuIndicator({ className, ...props }: React.ComponentProps<typeof NavigationMenuPrimitive.Indicator>) {
  return (
    <NavigationMenuPrimitive.Indicator
      data-slot="navigation-menu-indicator"
      className={cn(
        "top-full z-[1] flex h-1.5 items-end justify-center overflow-hidden data-[state=hidden]:hidden",
        className
      )}
      {...props}
    >
      <div className="relative top-[60%] h-2 w-2 rotate-45 rounded-tl-sm bg-mist-200" />
    </NavigationMenuPrimitive.Indicator>
  )
}

export {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuIndicator,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
  navigationMenuTriggerStyle,
  NavigationMenuViewport,
}
