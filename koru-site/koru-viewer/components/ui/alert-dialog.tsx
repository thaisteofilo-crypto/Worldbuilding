"use client"

import * as React from "react"
import { AlertDialog as AlertDialogPrimitive } from "radix-ui"
import { XIcon } from "@phosphor-icons/react"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { useInertBackground } from "@/components/ui/use-inert-background"

/*
 * Diálogo de confirmação sobre Radix AlertDialog (A11Y-05): role=alertdialog,
 * foco preso e inicial no Cancelar, Esc fecha, foco volta ao gatilho, fundo
 * `inert`. Clique no véu NÃO fecha (decisão é explícita, comportamento do
 * Radix). Estrutura do @overlens/legacy-components/core/alert-dialog
 * (Header, HeaderRow, Body, Media, Footer, Action, Cancel, Close, `size`);
 * visual e movimento iguais ao Dialog do Korú: painel papel de 12px com fio
 * de tinta sobre o véu de areia, entra com scale 0.96 + opacidade em 200ms
 * ease-out e sai em 150ms (app/globals.css, data-koru-dialog).
 * Action e Cancel são o Button do Korú (pílula de 44px+), sem variante
 * destrutiva: ação perigosa fica como botão primário e o texto diz o que
 * acontece. Radix exige AlertDialogTitle e AlertDialogDescription.
 */

function AlertDialog(props: React.ComponentProps<typeof AlertDialogPrimitive.Root>) {
  return <AlertDialogPrimitive.Root data-slot="alert-dialog" {...props} />
}

function AlertDialogTrigger(props: React.ComponentProps<typeof AlertDialogPrimitive.Trigger>) {
  return <AlertDialogPrimitive.Trigger data-slot="alert-dialog-trigger" {...props} />
}

function AlertDialogPortal(props: React.ComponentProps<typeof AlertDialogPrimitive.Portal>) {
  return <AlertDialogPrimitive.Portal data-slot="alert-dialog-portal" {...props} />
}

function AlertDialogOverlay({ className, ...props }: React.ComponentProps<typeof AlertDialogPrimitive.Overlay>) {
  return (
    <AlertDialogPrimitive.Overlay
      data-slot="alert-dialog-overlay"
      data-koru-overlay=""
      className={cn("fixed inset-0 z-50 bg-overlay backdrop-blur-[2px]", className)}
      {...props}
    />
  )
}

function AlertDialogContent({
  className,
  size = "default",
  ...props
}: React.ComponentProps<typeof AlertDialogPrimitive.Content> & {
  /** "sm" fecha o painel em volta do conteúdo (largura ajustada). */
  size?: "default" | "sm"
}) {
  const ref = useInertBackground<HTMLDivElement>()
  return (
    <AlertDialogPortal>
      <AlertDialogOverlay />
      <AlertDialogPrimitive.Content
        ref={ref}
        data-slot="alert-dialog-content"
        data-size={size}
        data-koru-dialog=""
        className={cn(
          "group/alert-dialog-content fixed left-1/2 top-1/2 z-50 grid w-[calc(100%-36px)] -translate-x-1/2 -translate-y-1/2 gap-4",
          "max-h-[85dvh] overflow-y-auto rounded-md border border-ink bg-paper p-6 text-ink shadow-sheet",
          "data-[size=default]:max-w-lg data-[size=sm]:max-w-sm",
          className
        )}
        {...props}
      />
    </AlertDialogPortal>
  )
}

function AlertDialogHeader({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="alert-dialog-header" className={cn("flex flex-col gap-2 text-left", className)} {...props} />
}

/* Linha: mídia/ícone + título + botão de fechar. */
function AlertDialogHeaderRow({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="alert-dialog-header-row" className={cn("flex items-center gap-3", className)} {...props} />
}

function AlertDialogBody({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="alert-dialog-body" className={cn("flex flex-col gap-3", className)} {...props} />
}

/* Ícone ou imagem ao lado do título (escondido no mobile, como no legacy). */
function AlertDialogMedia({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="alert-dialog-media"
      className={cn("hidden shrink-0 items-center justify-center text-ink sm:inline-flex *:[svg]:size-8", className)}
      {...props}
    />
  )
}

function AlertDialogFooter({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="alert-dialog-footer"
      className={cn(
        "flex flex-col-reverse gap-2.5 sm:flex-row sm:justify-end group-data-[size=sm]/alert-dialog-content:sm:flex-col-reverse",
        className
      )}
      {...props}
    />
  )
}

function AlertDialogTitle({ className, ...props }: React.ComponentProps<typeof AlertDialogPrimitive.Title>) {
  return (
    <AlertDialogPrimitive.Title
      data-slot="alert-dialog-title"
      className={cn("flex-1 font-display text-obra font-light tracking-[-0.03em]", className)}
      {...props}
    />
  )
}

function AlertDialogDescription({
  className,
  ...props
}: React.ComponentProps<typeof AlertDialogPrimitive.Description>) {
  return (
    <AlertDialogPrimitive.Description
      data-slot="alert-dialog-description"
      className={cn("text-ui", className)}
      {...props}
    />
  )
}

/* X que dispensa o alerta (Cancel do Radix): círculo de 44px com retorno ao toque. */
function AlertDialogClose({
  className,
  rotuloFechar = "Fechar",
  ...props
}: React.ComponentProps<typeof AlertDialogPrimitive.Cancel> & { rotuloFechar?: string }) {
  return (
    <AlertDialogPrimitive.Cancel
      data-slot="alert-dialog-close"
      className={cn(
        "press ml-auto inline-flex size-11 shrink-0 items-center justify-center rounded-full text-ink hover:bg-mist-100",
        className
      )}
      {...props}
    >
      <XIcon aria-hidden="true" className="size-5" />
      <span className="sr-only">{rotuloFechar}</span>
    </AlertDialogPrimitive.Cancel>
  )
}

type OpcoesBotao = Pick<React.ComponentProps<typeof Button>, "variant" | "size">

function AlertDialogAction({
  className,
  variant = "primaria",
  size = "padrao",
  ...props
}: React.ComponentProps<typeof AlertDialogPrimitive.Action> & OpcoesBotao) {
  return (
    <Button variant={variant} size={size} asChild>
      <AlertDialogPrimitive.Action data-slot="alert-dialog-action" className={className} {...props} />
    </Button>
  )
}

function AlertDialogCancel({
  className,
  variant = "secundaria",
  size = "padrao",
  ...props
}: React.ComponentProps<typeof AlertDialogPrimitive.Cancel> & OpcoesBotao) {
  return (
    <Button variant={variant} size={size} asChild>
      <AlertDialogPrimitive.Cancel data-slot="alert-dialog-cancel" className={className} {...props} />
    </Button>
  )
}

export {
  AlertDialog,
  AlertDialogAction,
  AlertDialogBody,
  AlertDialogCancel,
  AlertDialogClose,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogHeaderRow,
  AlertDialogMedia,
  AlertDialogOverlay,
  AlertDialogPortal,
  AlertDialogTitle,
  AlertDialogTrigger,
}
