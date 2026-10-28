"use client"

import * as React from "react"

import { cn } from "@/lib/utils"
import { FieldErrorMessage, useFieldError } from "@/components/ui/field-error"

/* Área de texto: fonte 16px, fio preto, raio 6px, erro por aria-describedby. */ interface TextareaProps extends React.ComponentProps<"textarea"> {
  erro?: string | null
  validar?: (valor: string) => string | null | undefined
}

function Textarea({ className, id, erro, validar, onBlur, "aria-describedby": describedBy, ...props }: TextareaProps) {
  const campo = useFieldError<HTMLTextAreaElement>({ id, erro, validar, onBlur, describedBy })
  return (
    <>
      <textarea
        id={campo.campoId}
        data-slot="textarea"
        aria-invalid={campo.mensagem ? true : props["aria-invalid"]}
        aria-describedby={campo.ariaDescribedBy}
        onBlur={campo.handleBlur}
        className={cn(
          "flex min-h-28 w-full resize-y rounded-sm border border-ink bg-paper px-3 py-2.5 font-sans text-base text-ink",
          "placeholder:text-ink aria-invalid:shadow-[inset_0_0_0_1px_var(--color-ink)]",
          "disabled:cursor-not-allowed disabled:border-dashed disabled:bg-mist-100",
          className
        )}
        {...props}
      />
      {campo.mensagem && <FieldErrorMessage id={campo.erroId}>{campo.mensagem}</FieldErrorMessage>}
    </>
  )
}

export { Textarea }
