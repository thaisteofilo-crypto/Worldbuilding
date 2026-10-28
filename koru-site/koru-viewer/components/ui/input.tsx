"use client"

import * as React from "react"

import { cn } from "@/lib/utils"
import { FieldErrorMessage, useFieldError } from "@/components/ui/field-error"

/*
 * Campo de texto: 48px de altura, fonte 16px (sem zoom no iOS), fio preto,
 * raio 6px. Erro em texto ligado por aria-describedby, validado no blur
 * (`validar`) ou controlado por fora (`erro`).
 */
interface InputProps extends React.ComponentProps<"input"> {
  erro?: string | null
  validar?: (valor: string) => string | null | undefined
}

function Input({ className, type, id, erro, validar, onBlur, "aria-describedby": describedBy, ...props }: InputProps) {
  const campo = useFieldError<HTMLInputElement>({ id, erro, validar, onBlur, describedBy })
  return (
    <>
      <input
        id={campo.campoId}
        type={type}
        data-slot="input"
        aria-invalid={campo.mensagem ? true : props["aria-invalid"]}
        aria-describedby={campo.ariaDescribedBy}
        onBlur={campo.handleBlur}
        className={cn(
          "h-12 w-full min-w-0 rounded-sm border border-ink bg-paper px-3 font-sans text-base text-ink",
          "placeholder:text-ink",
          "file:mr-3 file:h-9 file:rounded-full file:border file:border-ink file:bg-mist-100 file:px-3 file:font-sans file:text-ui file:text-ink",
          "aria-invalid:shadow-[inset_0_0_0_1px_var(--color-ink)]",
          "disabled:cursor-not-allowed disabled:border-dashed disabled:bg-mist-100",
          className
        )}
        {...props}
      />
      {campo.mensagem && <FieldErrorMessage id={campo.erroId}>{campo.mensagem}</FieldErrorMessage>}
    </>
  )
}

export { Input }
