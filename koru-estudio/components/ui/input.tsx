"use client"

import * as React from "react"

import { cn } from "@/lib/utils"
import { FieldError, useFieldError } from "@/components/ui/field"

/*
 * Campo de texto: 48px de altura, fonte 16px (sem zoom no iOS), raio de
 * controle, pele de campo: fundo + fio interno do tema (utilitário
 * field-surface, que inverte o fundo dentro de cartões). Erro em texto ligado
 * por aria-describedby, validado no blur (`validate`) ou controlado por fora
 * (`error`); o campo ganha fundo e anel danger. Trocas em 150ms, sem salto.
 * O botão do type="file" é pílula; o campo inteiro é o alvo do toque.
 * `data-slot` pode ser trocado por quem chama.
 */
interface InputProps extends React.ComponentProps<"input"> {
  /** Mensagem de erro controlada por fora (vence a de `validate`). */
  error?: string | null
  /** Valida ao sair do campo; devolve a mensagem ou nada. */
  validate?: (value: string) => string | null | undefined
}

function Input({
  className,
  type,
  id,
  error,
  validate,
  onBlur,
  onChange,
  "aria-describedby": describedBy,
  "aria-invalid": ariaInvalid,
  ...props
}: InputProps) {
  const field = useFieldError<HTMLInputElement>({ id, error, validate, onBlur, onChange, describedBy, ariaInvalid })
  return (
    <>
      <input
        id={field.fieldId}
        type={type}
        data-slot="input"
        {...props}
        aria-invalid={field.ariaInvalid}
        aria-describedby={field.ariaDescribedBy}
        onBlur={field.handleBlur}
        onChange={field.handleChange}
        className={cn(
          "field-surface focus-ring h-(--field-height-md) w-full min-w-0 rounded-(--field-radius) px-4 font-sans text-(length:--field-font-size) text-foreground",
          "placeholder:text-muted-foreground",
          // type="file": o respiro vertical centra o botão de 36px na caixa.
          "[&[type=file]]:py-1.25 file:mr-3 file:h-9 file:cursor-pointer file:rounded-pill file:border-0 file:bg-background file:shadow-raised file:px-3 file:font-sans file:text-ui file:text-foreground",
          "disabled:text-muted-foreground disabled:file:cursor-not-allowed",
          className
        )}
      />
      {field.message && (
        <FieldError id={field.errorId} className="mt-1.5">
          {field.message}
        </FieldError>
      )}
    </>
  )
}

export { Input }
export type { InputProps }
