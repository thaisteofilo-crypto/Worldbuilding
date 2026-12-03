"use client"

import * as React from "react"

import { cn } from "@/lib/utils"
import { FieldErrorMessage, useFieldError } from "@/components/ui/field-error"

/* Área de texto: fonte 16px, fio preto, raio 6px, erro por aria-describedby.
 * Erro, fio e desabilitado trocam em 150ms ease, como o Input (MOV-01).
 * Altura mínima de 112px e redimensionável só na vertical (resize-y): não
 * cresce sozinha com o texto, para não empurrar o botão de enviar. */
interface TextareaProps extends React.ComponentProps<"textarea"> {
  erro?: string | null
  validar?: (valor: string) => string | null | undefined
}

function Textarea({
  className,
  id,
  erro,
  validar,
  onBlur,
  onChange,
  "aria-describedby": describedBy,
  "aria-invalid": ariaInvalid,
  ...props
}: TextareaProps) {
  const campo = useFieldError<HTMLTextAreaElement>({ id, erro, validar, onBlur, onChange, describedBy, ariaInvalid })
  return (
    <>
      <textarea
        id={campo.campoId}
        data-slot="textarea"
        {...props}
        aria-invalid={campo.ariaInvalid}
        aria-describedby={campo.ariaDescribedBy}
        onBlur={campo.handleBlur}
        onChange={campo.handleChange}
        className={cn(
          "flex min-h-28 w-full min-w-0 resize-y rounded-sm border border-ink bg-paper px-3 py-2.5 font-sans text-base text-ink transition-[box-shadow,border-color,background-color] duration-150 ease-suave",
          "placeholder:text-ink-muted aria-invalid:border-destaque aria-invalid:shadow-erro",
          "disabled:cursor-not-allowed disabled:resize-none disabled:border-dashed disabled:bg-mist-100",
          className
        )}
      />
      {campo.mensagem && <FieldErrorMessage id={campo.erroId}>{campo.mensagem}</FieldErrorMessage>}
    </>
  )
}

export { Textarea }
export type { TextareaProps }
