"use client"

import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"
import { Label } from "@/components/ui/label"

/*
 * Estrutura de campo de formulário: FieldSet, FieldLegend, FieldGroup, Field
 * (vertical, horizontal, responsive), FieldContent, FieldLabel, FieldTitle,
 * FieldDescription, FieldSeparator e FieldError. Rótulo e legenda na fonte de
 * interface, descrição em muted-foreground. O FieldLabel que envolve um Field
 * vira cartão de borda suave; marcado, ganha fio e fundo de destaque (Radix
 * por data-state ou input nativo por :checked). Desabilitado: só o cursor.
 *
 * Fonte única do erro de campo: FieldError (texto único, lista de erros ou
 * children) e o hook useFieldError (valida no blur, liga a mensagem por
 * aria-describedby e anuncia com role="alert"). Input, Textarea e FormMessage
 * reusam os dois. Depois que o erro aparece, cada tecla revalida só para
 * apagá-lo; um erro novo nunca nasce enquanto se digita (continua sendo do blur).
 */
function useFieldError<E extends HTMLInputElement | HTMLTextAreaElement>({
  id,
  error,
  validate,
  onBlur,
  onChange,
  describedBy,
  ariaInvalid,
}: {
  id?: string
  error?: string | null
  validate?: (value: string) => string | null | undefined
  onBlur?: React.FocusEventHandler<E>
  onChange?: React.ChangeEventHandler<E>
  describedBy?: string
  ariaInvalid?: React.AriaAttributes["aria-invalid"]
}) {
  const auto = React.useId()
  const fieldId = id ?? auto
  const [localError, setLocalError] = React.useState<string | null>(null)
  const message = error ?? localError
  const errorId = `${fieldId}-error`

  const handleBlur: React.FocusEventHandler<E> = (e) => {
    if (validate) setLocalError(validate(e.currentTarget.value) ?? null)
    onBlur?.(e)
  }

  const handleChange: React.ChangeEventHandler<E> = (e) => {
    if (validate && localError && !validate(e.currentTarget.value)) setLocalError(null)
    onChange?.(e)
  }

  return {
    fieldId,
    message,
    errorId,
    handleBlur,
    handleChange,
    // Com mensagem, o campo é inválido mesmo que quem chama passe aria-invalid={false}.
    ariaInvalid: message ? true : ariaInvalid,
    ariaDescribedBy: [describedBy, message ? errorId : null].filter(Boolean).join(" ") || undefined,
  }
}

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
        "mb-3 font-sans text-foreground",
        "data-[variant=legend]:text-lead data-[variant=legend]:font-light data-[variant=legend]:font-display",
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

const fieldVariants = cva("group/field flex w-full gap-2 data-[invalid=true]:text-danger", {
  variants: {
    orientation: {
      vertical: "flex-col [&>*]:w-full [&>.sr-only]:w-auto",
      horizontal: [
        "flex-row items-start gap-4",
        "[&>[data-slot=field-label]]:min-h-(--touch-target) [&>[data-slot=field-label]]:flex-none [&>[data-slot=field-label]]:items-center",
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
  return (
    <div
      data-slot="field-content"
      className={cn("group/field-content flex flex-1 flex-col gap-1.5 leading-snug", className)}
      {...props}
    />
  )
}

/** Rótulo de um Field: o Label com ajustes de campo. */
function FieldLabel({ className, ...props }: React.ComponentProps<typeof Label>) {
  return (
    <Label
      data-slot="field-label"
      className={cn(
        "group/field-label peer/field-label flex w-fit gap-2 leading-snug group-data-[disabled=true]/field:cursor-not-allowed",
        "has-[>[data-slot=field]]:w-full has-[>[data-slot=field]]:flex-col has-[>[data-slot=field]]:rounded-panel has-[>[data-slot=field]]:border has-[>[data-slot=field]]:border-border-subtle [&>*]:data-[slot=field]:p-4",
        "has-data-[state=checked]:border-border has-data-[state=checked]:bg-surface-hover has-[input:checked]:border-border has-[input:checked]:bg-surface-hover",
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
        "flex w-fit items-center gap-2 font-sans text-ui font-semibold leading-snug text-foreground group-data-[disabled=true]/field:cursor-not-allowed",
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
        "font-sans text-ui font-normal leading-normal text-muted-foreground group-has-[[data-orientation=horizontal]]/field:text-balance",
        "last:mt-0 nth-last-2:-mt-1 [[data-variant=legend]+&]:-mt-1.5",
        "[&>a]:underline [&>a]:underline-offset-4 [&>a:hover]:text-foreground",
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
      <div aria-hidden="true" className="absolute inset-x-0 top-1/2 h-px bg-border-subtle" />
      {children && (
        <span
          className="relative mx-auto block w-fit bg-background px-2 text-muted-foreground"
          data-slot="field-separator-content"
        >
          {children}
        </span>
      )}
    </div>
  )
}

/**
 * Mensagem de erro de campo: texto único, lista de erros (ex.: react-hook-form)
 * ou children. Visual único do erro: Input, Textarea e FormMessage usam este.
 */
function FieldError({
  className,
  children,
  errors,
  ...props
}: React.ComponentProps<"div"> & { errors?: Array<{ message?: string } | undefined> }) {
  const content = React.useMemo(() => {
    if (children) return children
    if (!errors?.length) return null

    const unique = [...new Map(errors.map((item) => [item?.message, item])).values()]
    if (unique.length === 1) return unique[0]?.message

    return (
      <ul className="ml-4 flex list-disc flex-col gap-1">
        {unique.map((item, i) => (item?.message ? <li key={i}>{item.message}</li> : null))}
      </ul>
    )
  }, [children, errors])

  if (!content) return null

  return (
    <div
      role="alert"
      data-slot="field-error"
      className={cn("text-ui font-medium text-(--field-error-fg)", className)}
      {...props}
    >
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
  useFieldError,
}
