"use client"

import * as React from "react"
import { Dialog as DialogPrimitive } from "radix-ui"
import { XIcon } from "@phosphor-icons/react"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { useInertBackground } from "@/components/ui/use-inert-background"

/*
 * Diálogo central sobre Radix (A11Y-05): role=dialog + aria-modal,
 * aria-labelledby pelo DialogTitle, foco preso, Esc fecha, foco volta ao
 * gatilho, fundo `inert` (solto já no início da saída). Painel papel de
 * 12px com fio de tinta sobre o véu de areia (`bg-overlay`). Título em
 * Inter Tight 300 (text-obra), como os demais títulos (2026-11-24). Radix exige DialogTitle (pode
 * ser sr-only) e DialogDescription ou aria-describedby={undefined}.
 * Chega de scale(0.96) + opacidade em 200ms ease-out e sai em 150ms pelo
 * mesmo caminho; transição interrompível (@starting-style em app/globals.css).
 * Sob reduced-motion, só opacidade em 150ms.
 * Estrutura do @overlens/legacy-components/core/dialog: DialogBody (miolo
 * que rola) e DialogFooter com `showCloseButton` (botão Fechar secundário);
 * cores, raios e movimento são do Korú.
 */

function Dialog(props: React.ComponentProps<typeof DialogPrimitive.Root>) {
  return <DialogPrimitive.Root data-slot="dialog" {...props} />
}

function DialogTrigger(props: React.ComponentProps<typeof DialogPrimitive.Trigger>) {
  return <DialogPrimitive.Trigger data-slot="dialog-trigger" {...props} />
}

function DialogPortal(props: React.ComponentProps<typeof DialogPrimitive.Portal>) {
  return <DialogPrimitive.Portal data-slot="dialog-portal" {...props} />
}

function DialogClose(props: React.ComponentProps<typeof DialogPrimitive.Close>) {
  return <DialogPrimitive.Close data-slot="dialog-close" {...props} />
}

function DialogOverlay({ className, ...props }: React.ComponentProps<typeof DialogPrimitive.Overlay>) {
  return (
    <DialogPrimitive.Overlay
      data-slot="dialog-overlay"
      data-koru-overlay=""
      className={cn("fixed inset-0 z-50 bg-overlay backdrop-blur-[2px]", className)}
      {...props}
    />
  )
}

interface DialogContentProps extends React.ComponentProps<typeof DialogPrimitive.Content> {
  showCloseButton?: boolean
  rotuloFechar?: string
}

function DialogContent({
  className,
  children,
  showCloseButton = true,
  rotuloFechar = "Fechar",
  ...props
}: DialogContentProps) {
  const ref = useInertBackground<HTMLDivElement>()
  return (
    <DialogPortal>
      <DialogOverlay />
      <DialogPrimitive.Content
        ref={ref}
        data-slot="dialog-content"
        aria-modal="true"
        data-koru-dialog=""
        className={cn(
          "fixed left-1/2 top-1/2 z-50 grid w-[calc(100%-36px)] max-w-lg -translate-x-1/2 -translate-y-1/2 gap-4",
          "max-h-[85dvh] overflow-y-auto rounded-md border border-ink bg-paper p-6 text-ink shadow-sheet",
          className
        )}
        {...props}
      >
        {children}
        {showCloseButton && (
          <DialogPrimitive.Close
            data-slot="dialog-close"
            className="press absolute right-2 top-2 inline-flex size-11 items-center justify-center rounded-full hover:bg-mist-100"
          >
            <XIcon aria-hidden="true" className="size-5" />
            <span className="sr-only">{rotuloFechar}</span>
          </DialogPrimitive.Close>
        )}
      </DialogPrimitive.Content>
    </DialogPortal>
  )
}

function DialogHeader({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="dialog-header" className={cn("flex flex-col gap-2 pr-10", className)} {...props} />
}

/* Miolo que rola sozinho quando o conteúdo passa da altura do painel. */
function DialogBody({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="dialog-body"
      className={cn("flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto", className)}
      {...props}
    />
  )
}

function DialogFooter({
  className,
  children,
  showCloseButton = false,
  rotuloFechar = "Fechar",
  ...props
}: React.ComponentProps<"div"> & {
  /** Acrescenta um botão secundário que fecha o diálogo. */
  showCloseButton?: boolean
  rotuloFechar?: string
}) {
  return (
    <div
      data-slot="dialog-footer"
      className={cn("flex flex-col-reverse gap-2.5 sm:flex-row sm:justify-end", className)}
      {...props}
    >
      {children}
      {showCloseButton && (
        <DialogPrimitive.Close asChild>
          <Button variant="secundaria">{rotuloFechar}</Button>
        </DialogPrimitive.Close>
      )}
    </div>
  )
}

function DialogTitle({ className, ...props }: React.ComponentProps<typeof DialogPrimitive.Title>) {
  return (
    <DialogPrimitive.Title
      data-slot="dialog-title"
      className={cn("font-display text-obra font-light tracking-[-0.03em]", className)}
      {...props}
    />
  )
}

function DialogDescription({ className, ...props }: React.ComponentProps<typeof DialogPrimitive.Description>) {
  return <DialogPrimitive.Description data-slot="dialog-description" className={cn("text-ui", className)} {...props} />
}

export {
  Dialog,
  DialogBody,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
}
