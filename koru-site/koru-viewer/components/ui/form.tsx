"use client"

import * as React from "react"
import { Slot } from "radix-ui"
import {
  Controller,
  FormProvider,
  useFormContext,
  useFormState,
  type ControllerProps,
  type FieldPath,
  type FieldValues,
} from "react-hook-form"

import { Label } from "@/components/ui/label"
import { FieldErrorMessage } from "@/components/ui/field-error"
import { cn } from "@/lib/utils"

/*
 * Formulário sobre react-hook-form. Estrutura do legacy (core/form.tsx):
 * Form (FormProvider), FormField (Controller), FormItem, FormLabel,
 * FormControl (Slot que liga id, aria-describedby e aria-invalid),
 * FormDescription, FormMessage, useFormField. Trocas: o rótulo é o Label do
 * Korú e vira text-destaque com erro; FormMessage usa o FieldErrorMessage
 * (components/ui/field-error.tsx): role="alert", text-ui, text-destaque, mesma
 * mensagem dos campos com `validar`. aria-invalid no FormControl acende o
 * fio interno (shadow-erro) em Input, Select, Switch etc.
 */

const Form = FormProvider

type FormFieldContextValue<
  TFieldValues extends FieldValues = FieldValues,
  TName extends FieldPath<TFieldValues> = FieldPath<TFieldValues>,
> = { name: TName }

const FormFieldContext = React.createContext<FormFieldContextValue | null>(null)

type FormItemContextValue = { id: string }
const FormItemContext = React.createContext<FormItemContextValue | null>(null)

const FormField = <
  TFieldValues extends FieldValues = FieldValues,
  TName extends FieldPath<TFieldValues> = FieldPath<TFieldValues>,
>(
  props: ControllerProps<TFieldValues, TName>
) => {
  return (
    <FormFieldContext.Provider value={{ name: props.name } as FormFieldContextValue}>
      <Controller {...props} />
    </FormFieldContext.Provider>
  )
}

const useFormField = () => {
  const fieldContext = React.useContext(FormFieldContext)
  const itemContext = React.useContext(FormItemContext)
  const { getFieldState } = useFormContext()
  const formState = useFormState({ name: fieldContext?.name })

  if (!fieldContext) throw new Error("useFormField deve ser usado dentro de <FormField>.")
  if (!itemContext) throw new Error("useFormField deve ser usado dentro de <FormItem>.")

  const fieldState = getFieldState(fieldContext.name, formState)
  const { id } = itemContext

  return {
    id,
    name: fieldContext.name,
    formItemId: `${id}-form-item`,
    formDescriptionId: `${id}-form-item-description`,
    formMessageId: `${id}-form-item-message`,
    ...fieldState,
  }
}

function FormItem({ className, ...props }: React.ComponentProps<"div">) {
  const id = React.useId()
  return (
    <FormItemContext.Provider value={{ id }}>
      <div data-slot="form-item" className={cn("grid gap-2", className)} {...props} />
    </FormItemContext.Provider>
  )
}

function FormLabel({ className, ...props }: React.ComponentProps<typeof Label>) {
  const { error, formItemId } = useFormField()
  return (
    <Label
      data-slot="form-label"
      data-error={!!error}
      className={cn("data-[error=true]:text-destaque", className)}
      htmlFor={formItemId}
      {...props}
    />
  )
}

function FormControl(props: React.ComponentProps<typeof Slot.Root>) {
  const { error, formItemId, formDescriptionId, formMessageId } = useFormField()
  return (
    <Slot.Root
      data-slot="form-control"
      id={formItemId}
      aria-describedby={!error ? formDescriptionId : `${formDescriptionId} ${formMessageId}`}
      aria-invalid={!!error}
      {...props}
    />
  )
}

/** Texto de apoio sob o campo; some quando há erro (a mensagem toma o lugar). */
function FormDescription({ className, ...props }: React.ComponentProps<"p">) {
  const { formDescriptionId, error } = useFormField()
  if (error) return null
  return (
    <p
      data-slot="form-description"
      id={formDescriptionId}
      className={cn("text-ui text-ink-muted", className)}
      {...props}
    />
  )
}

/** Mensagem de erro do campo (ou children, se não houver erro). Visual de FieldErrorMessage. */
function FormMessage({ children }: { children?: React.ReactNode }) {
  const { error, formMessageId } = useFormField()
  const body = error ? String(error.message ?? "") : children
  if (!body) return null
  return (
    <FieldErrorMessage id={formMessageId}>{body}</FieldErrorMessage>
  )
}

export { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage, useFormField }
