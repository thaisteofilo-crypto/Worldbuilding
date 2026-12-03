import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { XIcon } from "@phosphor-icons/react"

import { buttonVariants } from "@/components/ui/button"
import { cn } from "@/lib/utils"

/*
 * Aviso fixo dentro da página (diferente do Toast, que some em 8 s).
 * Estrutura do Alert do @overlens/legacy-components (Alert, AlertHeader,
 * AlertIcon, AlertTitle, AlertDescription, AlertClose, AlertActions,
 * AlertAction); trocados: fundo preto com gradiente por papel/areia com fio
 * de tinta, raio de 12px, cores semânticas por tinta e `destaque`, botões
 * pelos mesmos visuais do Button (pílula, 44px).
 *
 * A cor nunca diz o estado sozinha (A11Y-07): o título é obrigatório e o
 * ícone de AlertIcon muda de forma. role="alert" (assertivo) só em
 * `destructive`; os outros são role="status" (polite), para não interromper
 * a leitora.
 */
const alertVariants = cva("relative flex w-full flex-col gap-2 rounded-md border p-4 font-sans text-ui text-ink", {
  variants: {
    variant: {
      default: "border-ink bg-paper",
      destructive: "border-destaque bg-paper [&_[data-slot=alert-icon]]:text-destaque",
      warning: "border-ink bg-mist-100",
      info: "border-ink bg-mist-100",
      success: "border-ink bg-mist-100",
    },
  },
  defaultVariants: { variant: "default" },
})

function Alert({
  className,
  variant,
  role,
  ...props
}: React.ComponentProps<"div"> & VariantProps<typeof alertVariants>) {
  return (
    <div
      data-slot="alert"
      data-variant={variant ?? "default"}
      role={role ?? (variant === "destructive" ? "alert" : "status")}
      className={cn(alertVariants({ variant }), className)}
      {...props}
    />
  )
}

/** Linha do ícone, do título e do botão de fechar. */
function AlertHeader({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="alert-header" className={cn("flex items-center gap-2", className)} {...props} />
}

/** Ícone à frente do título (Phosphor, 20px). */
function AlertIcon({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="alert-icon"
      aria-hidden="true"
      className={cn("inline-flex shrink-0 items-center justify-center [&>svg]:size-5", className)}
      {...props}
    />
  )
}

function AlertTitle({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="alert-title"
      className={cn("flex min-h-6 flex-1 items-center font-sans text-ui font-medium leading-tight", className)}
      {...props}
    />
  )
}

function AlertDescription({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="alert-description"
      className={cn("font-sans text-ui leading-relaxed text-ink [&_p]:leading-relaxed", className)}
      {...props}
    />
  )
}

/** Fecha o aviso. Círculo de 44px (A11Y-01); o rótulo pode ser trocado por aria-label. */
function AlertClose({ className, ...props }: React.ComponentProps<"button">) {
  return (
    <button
      data-slot="alert-close"
      type="button"
      aria-label="Fechar"
      className={cn(
        "-m-2 ml-auto inline-flex size-11 shrink-0 items-center justify-center rounded-full text-ink transition-colors hover:bg-mist-200",
        className
      )}
      {...props}
    >
      <XIcon className="size-5" aria-hidden="true" />
    </button>
  )
}

function AlertActions({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="alert-actions" className={cn("flex flex-wrap items-center gap-2 pt-2", className)} {...props} />
}

/** Ação do aviso: pílula do Button (compacta, 44px). `primary` é tinta cheia; `secondary`, areia. */
function AlertAction({
  className,
  variant = "primary",
  ...props
}: React.ComponentProps<"button"> & { variant?: "primary" | "secondary" }) {
  return (
    <button
      data-slot="alert-action"
      type="button"
      className={cn(
        buttonVariants({ variant: variant === "primary" ? "primaria" : "secundaria", size: "compacto" }),
        className
      )}
      {...props}
    />
  )
}

export { Alert, AlertAction, AlertActions, AlertClose, AlertDescription, AlertHeader, AlertIcon, AlertTitle }
