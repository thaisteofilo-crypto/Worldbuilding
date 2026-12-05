"use client"

import * as React from "react"
import { Popover as PopoverPrimitive } from "radix-ui"

import { cn } from "@/lib/utils"
import { FLOATING_PANEL } from "@/components/ui/menu-base"

/*
 * Popover sobre Radix, com o conserto do aria-controls no gatilho fechado.
 * Painel flutuante compartilhado com os menus (menu-base); título em fonte de
 * display; entrada por data-motion="menu" (tokens/base.css): cresce do
 * gatilho, sem keyframes.
 */

function Popover(props: React.ComponentProps<typeof PopoverPrimitive.Root>) {
  return <PopoverPrimitive.Root data-slot="popover" {...props} />
}

/*
 * Elemento que abre o popover. O Radix põe `aria-controls` antes de o portal
 * montar; fechado, ele aponta para um id que não existe, então é removido.
 */
function PopoverTrigger({ ref, ...props }: React.ComponentProps<typeof PopoverPrimitive.Trigger>) {
  const innerRef = React.useRef<HTMLElement | null>(null)

  React.useEffect(() => {
    const el = innerRef.current
    if (!el) return
    const strip = () => {
      if (el.getAttribute("data-state") === "closed") el.removeAttribute("aria-controls")
    }
    strip()
    const observer = new MutationObserver(strip)
    observer.observe(el, { attributes: true, attributeFilter: ["data-state", "aria-controls"] })
    return () => observer.disconnect()
  }, [])

  const setRef = React.useCallback(
    (node: HTMLButtonElement | null) => {
      innerRef.current = node
      if (typeof ref === "function") ref(node)
      else if (ref) (ref as React.RefObject<HTMLButtonElement | null>).current = node
    },
    [ref]
  )

  return <PopoverPrimitive.Trigger data-slot="popover-trigger" ref={setRef} {...props} />
}

// O Radix dá role="dialog" ao painel, mas sem nome. Um PopoverTitle dentro
// dele se registra aqui e vira o aria-labelledby do painel.
const PopoverTitleContext = React.createContext<((id: string | undefined) => void) | null>(null)

function PopoverContent({
  className,
  align = "center",
  sideOffset = 8,
  ...props
}: React.ComponentProps<typeof PopoverPrimitive.Content>) {
  const [titleId, setTitleId] = React.useState<string | undefined>()
  return (
    <PopoverPrimitive.Portal>
      <PopoverTitleContext.Provider value={setTitleId}>
        <PopoverPrimitive.Content
          data-slot="popover-content"
          data-motion="menu"
          align={align}
          sideOffset={sideOffset}
          aria-labelledby={props["aria-label"] ? undefined : titleId}
          className={cn(FLOATING_PANEL, "w-(--popover-width) p-4", className)}
          {...props}
        />
      </PopoverTitleContext.Provider>
    </PopoverPrimitive.Portal>
  )
}

/** Ponto de ancoragem alternativo para o painel. */
function PopoverAnchor(props: React.ComponentProps<typeof PopoverPrimitive.Anchor>) {
  return <PopoverPrimitive.Anchor data-slot="popover-anchor" {...props} />
}

function PopoverHeader({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="popover-header" className={cn("flex flex-col gap-1", className)} {...props} />
}

function PopoverTitle({ className, id, ...props }: React.ComponentProps<"div">) {
  const autoId = React.useId()
  const titleId = id ?? autoId
  const register = React.useContext(PopoverTitleContext)
  React.useLayoutEffect(() => {
    register?.(titleId)
    return () => register?.(undefined)
  }, [register, titleId])
  return (
    <div
      id={titleId}
      data-slot="popover-title"
      className={cn("font-display weight-display text-ui tracking-(--popover-title-tracking)", className)}
      {...props}
    />
  )
}

function PopoverDescription({ className, ...props }: React.ComponentProps<"p">) {
  return <p data-slot="popover-description" className={cn("text-muted-foreground", className)} {...props} />
}

export {
  Popover,
  PopoverAnchor,
  PopoverContent,
  PopoverDescription,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
}
