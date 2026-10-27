"use client"

import * as React from "react"

/*
 * Erro de campo (A11Y-09, HEU-03): valida ao sair do campo, liga a mensagem
 * por aria-describedby e anuncia com role="alert". Usado por Input e Textarea.
 */
export function useFieldError<E extends HTMLInputElement | HTMLTextAreaElement>({
  id,
  erro,
  validar,
  onBlur,
  describedBy,
}: {
  id?: string
  erro?: string | null
  validar?: (valor: string) => string | null | undefined
  onBlur?: React.FocusEventHandler<E>
  describedBy?: string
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

  return {
    campoId,
    mensagem,
    erroId,
    handleBlur,
    ariaDescribedBy: [describedBy, mensagem ? erroId : null].filter(Boolean).join(" ") || undefined,
  }
}

export function FieldErrorMessage({ id, children }: { id: string; children: React.ReactNode }) {
  return (
    <p id={id} role="alert" className="mt-1.5 text-ui font-medium text-ink">
      {children}
    </p>
  )
}
