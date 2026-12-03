"use client"

import * as React from "react"
import { Dialog as SheetPrimitive } from "radix-ui"
import { XIcon } from "@phosphor-icons/react"

import { cn } from "@/lib/utils"
import { useInertBackground } from "@/components/ui/use-inert-background"

/*
 * Sheet (painel que sobe da base) sobre Radix Dialog (A11Y-05):
 * role=dialog + aria-modal, foco preso, Esc fecha, foco volta ao gatilho,
 * fundo `inert` (solto já no início da saída). Raio de 24px nos cantos
 * livres, véu de areia (`bg-overlay`) com blur de 2px, safe-area.
 * `superficie="escura"` é o menu (ink-soft, texto papel; data-surface="dark"
 * troca o contorno de foco para papel). Como ink-soft = ink, o hover no
 * escuro inverte (papel com tinta) em vez de escurecer.
 * Radix exige SheetTitle (pode ser sr-only) e SheetDescription ou
 * aria-describedby={undefined}.
 * Movimento só por CSS (app/globals.css, data-koru-sheet): entra em 300ms
 * com a curva de gaveta e sai em 200ms ease-out pelo mesmo lado (base, topo,
 * direita ou esquerda); transição interrompível com @starting-style. Sob
 * reduced-motion vira fade de 150ms. Arredonda só os cantos livres (FORM-02).
 * Estrutura do @overlens/legacy-components/core/sheet: SheetClose e
 * SheetFooter (linha de ações) somados; cores, raios e movimento do Korú.
 */

function Sheet(props: React.ComponentProps<typeof SheetPrimitive.Root>) {
  return <SheetPrimitive.Root data-slot="sheet" {...props} />
}

function SheetTrigger(props: React.ComponentProps<typeof SheetPrimitive.Trigger>) {
  return <SheetPrimitive.Trigger data-slot="sheet-trigger" {...props} />
}

function SheetClose(props: React.ComponentProps<typeof SheetPrimitive.Close>) {
  return <SheetPrimitive.Close data-slot="sheet-close" {...props} />
}

function SheetPortal(props: React.ComponentProps<typeof SheetPrimitive.Portal>) {
  return <SheetPrimitive.Portal data-slot="sheet-portal" {...props} />
}

function SheetOverlay({ className, ...props }: React.ComponentProps<typeof SheetPrimitive.Overlay>) {
  return (
    <SheetPrimitive.Overlay
      data-slot="sheet-overlay"
      data-koru-overlay=""
      className={cn("fixed inset-0 z-50 bg-overlay backdrop-blur-[2px]", className)}
      {...props}
    />
  )
}

type LadoSheet = "bottom" | "right" | "left" | "top"

const LADOS: Record<LadoSheet, string> = {
  bottom: "inset-x-0 bottom-0 max-h-[85dvh] rounded-t-lg pb-[max(18px,env(safe-area-inset-bottom))]",
  top: "inset-x-0 top-0 max-h-[85dvh] rounded-b-lg pt-[max(18px,env(safe-area-inset-top))]",
  right: "inset-y-0 right-0 h-dvh w-[min(85vw,24rem)] rounded-l-lg pr-[env(safe-area-inset-right)]",
  left: "inset-y-0 left-0 h-dvh w-[min(85vw,24rem)] rounded-r-lg pl-[env(safe-area-inset-left)]",
}

interface SheetContentProps extends React.ComponentProps<typeof SheetPrimitive.Content> {
  side?: LadoSheet
  /** "clara" (papel, padrão) ou "escura" (ink-soft: menu). */
  superficie?: "clara" | "escura"
  showCloseButton?: boolean
  /** Texto do botão de fechar (nome acessível). */
  rotuloFechar?: string
}

function SheetContent({
  className,
  children,
  side = "bottom",
  superficie = "clara",
  showCloseButton = true,
  rotuloFechar = "Fechar",
  ...props
}: SheetContentProps) {
  const ref = useInertBackground<HTMLDivElement>()
  const escura = superficie === "escura"
  return (
    <SheetPortal>
      <SheetOverlay />
      <SheetPrimitive.Content
        ref={ref}
        data-slot="sheet-content"
        aria-modal="true"
        data-koru-sheet=""
        data-side={side}
        data-surface={escura ? "dark" : undefined}
        className={cn(
          "fixed z-50 flex flex-col gap-4 overflow-y-auto overscroll-contain shadow-sheet",
          escura ? "bg-ink-soft text-paper" : "bg-paper text-ink",
          LADOS[side],
          className
        )}
        {...props}
      >
        {children}
        {showCloseButton && (
          <SheetPrimitive.Close
            data-slot="sheet-close"
            className={cn(
              "press absolute right-2.5 top-2.5 inline-flex size-11 items-center justify-center rounded-full",
              escura ? "text-paper hover:bg-paper hover:text-ink" : "text-ink hover:bg-mist-100"
            )}
          >
            <XIcon aria-hidden="true" className="size-5" />
            <span className="sr-only">{rotuloFechar}</span>
          </SheetPrimitive.Close>
        )}
      </SheetPrimitive.Content>
    </SheetPortal>
  )
}

function SheetHeader({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="sheet-header" className={cn("flex flex-col gap-1 px-[18px] pt-5 pr-16", className)} {...props} />
}

function SheetFooter({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="sheet-footer"
      className={cn("mt-auto flex flex-col-reverse gap-2.5 px-[18px] sm:flex-row sm:justify-end", className)}
      {...props}
    />
  )
}

function SheetTitle({ className, ...props }: React.ComponentProps<typeof SheetPrimitive.Title>) {
  return (
    <SheetPrimitive.Title
      data-slot="sheet-title"
      className={cn("font-sans text-ui font-bold uppercase tracking-[0.14em]", className)}
      {...props}
    />
  )
}

function SheetDescription({ className, ...props }: React.ComponentProps<typeof SheetPrimitive.Description>) {
  return <SheetPrimitive.Description data-slot="sheet-description" className={cn("text-ui", className)} {...props} />
}

export { Sheet, SheetTrigger, SheetClose, SheetContent, SheetHeader, SheetFooter, SheetTitle, SheetDescription }
