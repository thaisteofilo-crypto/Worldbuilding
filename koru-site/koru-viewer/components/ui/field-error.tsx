"use client"

import * as React from "react"

import { cn } from "@/lib/utils"

/*
 * Erro de campo (A11Y-09, HEU-03): valida ao sair do campo, liga a mensagem
 * por aria-describedby e anuncia com role="alert". Usado por Input e Textarea.
 * Depois que o erro aparece, cada tecla revalida só para apagá-lo: corrigido
 * o valor, a marca sai sem esperar o blur; um erro novo nunca nasce enquanto
 * se digita (continua sendo do blur).
 */
export function useFieldError<E extends HTMLInputElement | HTMLTextAreaElement>({
  id,
  erro,
  validar,
  onBlur,
  onChange,
  describedBy,
  ariaInvalid,
}: {
  id?: string
  erro?: string | null
  validar?: (valor: string) => string | null | undefined
  onBlur?: React.FocusEventHandler<E>
  onChange?: React.ChangeEventHandler<E>
  describedBy?: string
  ariaInvalid?: React.AriaAttributes["aria-invalid"]
}) {
  const auto = React.useId()
  const campoId = id ?? auto
  const [erroLocal, setErroLocal] = React.useState<string | null>(null)
  const mensagem = erro ?? erroLocal
  const erroId = `${campoId}-erro`

  const handleBlur: React.FocusEventHandler<E> = (e) => {
    if (validar) setErroLocal(validar(e.currentTarget.value) ?? null)
    onBlur?.(e)
  }

  const handleChange: React.ChangeEventHandler<E> = (e) => {
    if (validar && erroLocal && !validar(e.currentTarget.value)) setErroLocal(null)
    onChange?.(e)
  }

  return {
    campoId,
    mensagem,
    erroId,
    handleBlur,
    handleChange,
    // Com mensagem, o campo é inválido mesmo que quem chama passe aria-invalid={false}.
    ariaInvalid: mensagem ? true : ariaInvalid,
    ariaDescribedBy: [describedBy, mensagem ? erroId : null].filter(Boolean).join(" ") || undefined,
  }
}

/** Visual único do erro de campo: FieldErrorMessage (Input/Textarea) e FieldError (field.tsx) usam o mesmo. */
export const CLASSE_ERRO_CAMPO = "mt-1.5 text-ui font-medium text-destaque"

export function FieldErrorMessage({
  id,
  className,
  children,
  ...props
}: { id?: string } & Omit<React.ComponentProps<"p">, "id">) {
  return (
    <p id={id} data-slot="field-error" role="alert" className={cn(CLASSE_ERRO_CAMPO, className)} {...props}>
      {children}
    </p>
  )
}
