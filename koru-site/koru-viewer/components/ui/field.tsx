"use client"

import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"
import { Label } from "@/components/ui/label"
import { Separator } from "@/components/ui/separator"
import { CLASSE_ERRO_CAMPO } from "@/components/ui/field-error"

/*
 * Estrutura do Field do @overlens/legacy-components (FieldSet, FieldLegend,
 * FieldGroup, Field vertical/horizontal/responsive, FieldContent, FieldLabel,
 * FieldTitle, FieldDescription, FieldSeparator, FieldError; data-slot e
 * data-invalid). Visual do Korú: rótulo e legenda em Inter 16px, descrição em
 * ink-muted, erro no mesmo visual de field-error.tsx (CLASSE_ERRO_CAMPO).
 * Saíram: o recuo pl-2 e o `adjust` (o rótulo já nasce alinhado ao campo) e o
 * opacity-50 do desabilitado (IDV-03: só o cursor muda). O FieldLabel que
 * envolve um Field vira cartão de borda suave; marcado, ganha fio de tinta e
 * fundo areia (Radix por data-state ou input nativo por :checked).
 */
function FieldSet({ className, ...props }: React.ComponentProps<"fieldset">) {
  return (
    <fieldset
      data-slot="field-set"
      className={cn(
        "flex flex-col gap-6",
        "has-[>[data-slot=checkbox-group]]:gap-3 has-[>[data-slot=radio-group]]:gap-3",
        className
      )}
      {...props}
    />
  )
}

/** Legenda de um FieldSet, em tamanho de título (legend) ou de rótulo (label). */
function FieldLegend({
  className,
  variant = "legend",
  ...props
}: React.ComponentProps<"legend"> & { variant?: "legend" | "label" }) {
  return (
    <legend
      data-slot="field-legend"
      data-variant={variant}
      className={cn(
        "mb-3 font-sans text-ink",
        "data-[variant=legend]:text-obra data-[variant=legend]:font-light data-[variant=legend]:font-display",
        "data-[variant=label]:text-ui data-[variant=label]:font-semibold",
        className
      )}
      {...props}
    />
  )
}

/** Empilha vários Field com o mesmo espaçamento. */
function FieldGroup({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="field-group"
      className={cn(
        "group/field-group @container/field-group flex w-full flex-col gap-6 data-[slot=checkbox-group]:gap-3 [&>[data-slot=field-group]]:gap-4",
        className
      )}
      {...props}
    />
  )
}

const fieldVariants = cva("group/field flex w-full gap-2 data-[invalid=true]:text-destaque", {
  variants: {
    orientation: {
      vertical: "flex-col [&>*]:w-full [&>.sr-only]:w-auto",
      horizontal: [
        "flex-row items-start gap-4",
        "[&>[data-slot=field-label]]:min-h-11 [&>[data-slot=field-label]]:flex-none [&>[data-slot=field-label]]:items-center",
        "has-[>[data-slot=field-content]]:items-start",
      ].join(" "),
      responsive: [
        "flex-col [&>*]:w-full [&>.sr-only]:w-auto @md/field-group:flex-row @md/field-group:items-center @md/field-group:[&>*]:w-auto",
        "@md/field-group:[&>[data-slot=field-label]]:flex-auto",
        "@md/field-group:has-[>[data-slot=field-content]]:items-start",
      ].join(" "),
    },
  },
  defaultVariants: {
    orientation: "vertical",
  },
})

/** Campo de formulário: rótulo, controle, descrição e erro. Vertical, horizontal ou responsivo. */
function Field({
  className,
  orientation = "vertical",
  ...props
}: React.ComponentProps<"div"> & VariantProps<typeof fieldVariants>) {
  return (
    <div
      role="group"
      data-slot="field"
      data-orientation={orientation}
      className={cn(fieldVariants({ orientation }), className)}
      {...props}
    />
  )
}

/** Coluna de rótulo e descrição ao lado de um controle (Field horizontal). */
function FieldContent({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="field-content" className={cn("group/field-content flex flex-1 flex-col gap-1.5 leading-snug", className)} {...props} />
}

/** Rótulo de um Field: o Label do Korú com ajustes de campo. */
function FieldLabel({ className, ...props }: React.ComponentProps<typeof Label>) {
  return (
    <Label
      data-slot="field-label"
      className={cn(
        "group/field-label peer/field-label flex w-fit gap-2 leading-snug group-data-[disabled=true]/field:cursor-not-allowed",
        "has-[>[data-slot=field]]:w-full has-[>[data-slot=field]]:flex-col has-[>[data-slot=field]]:rounded-md has-[>[data-slot=field]]:border has-[>[data-slot=field]]:border-mist-200 [&>*]:data-[slot=field]:p-4",
        "has-data-[state=checked]:border-ink has-data-[state=checked]:bg-mist-50 has-[input:checked]:border-ink has-[input:checked]:bg-mist-50",
        className
      )}
      {...props}
    />
  )
}

/** Título de um Field quando não há <label> (ex.: grupo de opções). */
function FieldTitle({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="field-label"
      className={cn(
        "flex w-fit items-center gap-2 font-sans text-ui font-semibold leading-snug text-ink group-data-[disabled=true]/field:cursor-not-allowed",
        className
      )}
      {...props}
    />
  )
}

/** Texto de apoio abaixo do rótulo ou do controle. */
function FieldDescription({ className, ...props }: React.ComponentProps<"p">) {
  return (
    <p
      data-slot="field-description"
      className={cn(
        "font-sans text-ui font-normal leading-normal text-ink-muted group-has-[[data-orientation=horizontal]]/field:text-balance",
        "last:mt-0 nth-last-2:-mt-1 [[data-variant=legend]+&]:-mt-1.5",
        "[&>a]:underline [&>a]:underline-offset-4 [&>a:hover]:text-ink",
        className
      )}
      {...props}
    />
  )
}

/** Fio entre campos, com texto centralizado opcional. */
function FieldSeparator({ children, className, ...props }: React.ComponentProps<"div"> & { children?: React.ReactNode }) {
  return (
    <div
      data-slot="field-separator"
      data-content={!!children}
      className={cn("relative -my-2 h-5 text-ui", className)}
      {...props}
    >
      <Separator suave className="absolute inset-0 top-1/2" />
      {children && (
        <span className="relative mx-auto block w-fit bg-paper px-2 text-ink-muted" data-slot="field-separator-content">
          {children}
        </span>
      )}
    </div>
  )
}

/** Mensagem de erro de um Field: texto único ou lista de erros (ex.: react-hook-form). Mesmo visual de FieldErrorMessage. */
function FieldError({
  className,
  children,
  errors,
  ...props
}: React.ComponentProps<"div"> & { errors?: Array<{ message?: string } | undefined> }) {
  const content = React.useMemo(() => {
    if (children) return children
    if (!errors?.length) return null

    const unicos = [...new Map(errors.map((erro) => [erro?.message, erro])).values()]
    if (unicos.length === 1) return unicos[0]?.message

    return (
      <ul className="ml-4 flex list-disc flex-col gap-1">
        {unicos.map((erro, i) => (erro?.message ? <li key={i}>{erro.message}</li> : null))}
      </ul>
    )
  }, [children, errors])

  if (!content) return null

  return (
    <div role="alert" data-slot="field-error" className={cn(CLASSE_ERRO_CAMPO, "mt-0", className)} {...props}>
      {content}
    </div>
  )
}

export {
  Field,
  FieldContent,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
  FieldLegend,
  FieldSeparator,
  FieldSet,
  FieldTitle,
}
