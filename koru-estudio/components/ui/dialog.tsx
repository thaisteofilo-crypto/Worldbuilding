"use client"

import * as React from "react"
import { Dialog as DialogPrimitive } from "radix-ui"

import { useInertBackground } from "@/hooks/use-inert-background"
import { useLabels } from "@/lib/labels"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import {
  OVERLAY_CLOSE,
  OVERLAY_DESCRIPTION,
  OVERLAY_FOOTER,
  OVERLAY_PANEL,
  OVERLAY_TITLE,
  OVERLAY_VEIL,
  OverlayCloseContent,
} from "@/components/ui/overlay-panel"

/*
 * Diálogo central sobre Radix: role=dialog + aria-modal, aria-labelledby pelo
 * DialogTitle, foco preso, Esc fecha, foco volta ao gatilho, fundo `inert`
 * (solto já no início da saída). Radix exige DialogTitle (pode ser sr-only) e
 * DialogDescription ou aria-describedby={undefined}.
 * Entra com scale + opacidade e sai mais rápido pelo mesmo caminho; a
 * transição é interrompível (data-motion="dialog" em tokens/base.css). Sob
 * reduced-motion, só opacidade.
 * DialogBody é o miolo que rola; DialogFooter com `showCloseButton` acrescenta
 * um botão secundário de fechar.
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
      data-motion="overlay"
      className={cn(OVERLAY_VEIL, className)}
      {...props}
    />
  )
}

type DialogContentProps = React.ComponentProps<typeof DialogPrimitive.Content> & {
  /** Mostra o X de fechar no canto (padrão: sim). */
  showCloseButton?: boolean
  /** Nome acessível do X; padrão vem de useLabels().close. */
  closeLabel?: string
}

function DialogContent({
  className,
  children,
  ref,
  showCloseButton = true,
  closeLabel,
  ...props
}: DialogContentProps) {
  const labels = useLabels()
  const inertRef = useInertBackground<HTMLDivElement>(ref)
  return (
    <DialogPortal>
      <DialogOverlay />
      <DialogPrimitive.Content
        ref={inertRef}
        data-slot="dialog-content"
        data-motion="dialog"
        aria-modal="true"
        className={cn(OVERLAY_PANEL, "max-w-(--dialog-max-width)", className)}
        {...props}
      >
        {children}
        {showCloseButton && (
          <DialogPrimitive.Close
            data-slot="dialog-close"
            className={cn(OVERLAY_CLOSE, "absolute right-2 top-2")}
          >
            <OverlayCloseContent label={closeLabel ?? labels.close} />
          </DialogPrimitive.Close>
        )}
      </DialogPrimitive.Content>
    </DialogPortal>
  )
}

function DialogHeader({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="dialog-header" className={cn("flex flex-col gap-2 pr-10", className)} {...props} />
}

/** Miolo que rola sozinho quando o conteúdo passa da altura do painel. */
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
  closeLabel,
  ...props
}: React.ComponentProps<"div"> & {
  /** Acrescenta um botão secundário que fecha o diálogo. */
  showCloseButton?: boolean
  /** Texto do botão; padrão vem de useLabels().close. */
  closeLabel?: string
}) {
  const labels = useLabels()
  return (
    <div data-slot="dialog-footer" className={cn(OVERLAY_FOOTER, className)} {...props}>
      {children}
      {showCloseButton && (
        <DialogPrimitive.Close asChild>
          <Button variant="secondary">{closeLabel ?? labels.close}</Button>
        </DialogPrimitive.Close>
      )}
    </div>
  )
}

function DialogTitle({ className, ...props }: React.ComponentProps<typeof DialogPrimitive.Title>) {
  return <DialogPrimitive.Title data-slot="dialog-title" className={cn(OVERLAY_TITLE, className)} {...props} />
}

function DialogDescription({ className, ...props }: React.ComponentProps<typeof DialogPrimitive.Description>) {
  return (
    <DialogPrimitive.Description
      data-slot="dialog-description"
      className={cn(OVERLAY_DESCRIPTION, className)}
      {...props}
    />
  )
}

export {
  Dialog,
  DialogBody,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogOverlay,
  DialogPortal,
  DialogTitle,
  DialogTrigger,
}
export type { DialogContentProps }
