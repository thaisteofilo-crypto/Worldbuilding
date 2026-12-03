"use client"

import * as React from "react"
import { Popover as PopoverPrimitive } from "radix-ui"

import { cn } from "@/lib/utils"

/*
 * Popover. Estrutura do legacy-components (subcomponentes, data-slot, o
 * conserto do aria-controls no gatilho fechado). Trocas: painel papel com
 * fio mist-200, raio 12px e shadow-float; título em Inter Tight 300;
 * entrada por `data-koru-menu` (app/globals.css, receita 4.8): cresce do
 * gatilho de 0.96 a 1 em 200ms ease-out, sai em 150ms, sem keyframes.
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

function PopoverContent({
  className,
  align = "center",
  sideOffset = 8,
  ...props
}: React.ComponentProps<typeof PopoverPrimitive.Content>) {
  return (
    <PopoverPrimitive.Portal>
      <PopoverPrimitive.Content
        data-slot="popover-content"
        data-koru-menu=""
        align={align}
        sideOffset={sideOffset}
        className={cn(
          "z-50 w-72 rounded-md border border-mist-200 bg-paper p-4 font-sans text-ui text-ink shadow-float",
          className
        )}
        {...props}
      />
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

function PopoverTitle({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="popover-title"
      className={cn("font-display text-ui font-light tracking-[-0.02em]", className)}
      {...props}
    />
  )
}

function PopoverDescription({ className, ...props }: React.ComponentProps<"p">) {
  return <p data-slot="popover-description" className={cn("text-ink-muted", className)} {...props} />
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
