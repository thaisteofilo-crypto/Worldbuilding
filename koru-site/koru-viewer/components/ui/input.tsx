"use client"

import * as React from "react"

import { cn } from "@/lib/utils"
import { FieldErrorMessage, useFieldError } from "@/components/ui/field-error"

/*
 * Campo de texto: 48px de altura, fonte 16px (sem zoom no iOS), fio preto,
 * raio 6px. Erro em texto ligado por aria-describedby, validado no blur
 * (`validar`) ou controlado por fora (`erro`). A marca de erro (sombra),
 * o fio e o fundo do desabilitado trocam em 150ms ease, sem salto (MOV-01).
 * Foco: o contorno de 2px da base (A11Y-03), que segue o raio de 6px.
 * O botão do type="file" é pílula (botões sempre pílula); o campo inteiro,
 * de 48px, é o alvo do toque.
 * `data-slot` pode ser trocado por quem chama (grade-imagens usa "alt-slot").
 */
interface InputProps extends React.ComponentProps<"input"> {
  erro?: string | null
  validar?: (valor: string) => string | null | undefined
}

function Input({
  className,
  type,
  id,
  erro,
  validar,
  onBlur,
  onChange,
  "aria-describedby": describedBy,
  "aria-invalid": ariaInvalid,
  ...props
}: InputProps) {
  const campo = useFieldError<HTMLInputElement>({ id, erro, validar, onBlur, onChange, describedBy, ariaInvalid })
  return (
    <>
      <input
        id={campo.campoId}
        type={type}
        data-slot="input"
        {...props}
        aria-invalid={campo.ariaInvalid}
        aria-describedby={campo.ariaDescribedBy}
        onBlur={campo.handleBlur}
        onChange={campo.handleChange}
        className={cn(
          "h-12 w-full min-w-0 rounded-sm border border-ink bg-paper px-3 font-sans text-base text-ink transition-[box-shadow,border-color,background-color] duration-150 ease-suave",
          "placeholder:text-ink-muted",
          // type="file": 5px em cima e embaixo centram o botão de 36px na caixa de 48px.
          "[&[type=file]]:py-1.25 file:mr-3 file:h-9 file:cursor-pointer file:rounded-full file:border file:border-ink file:bg-mist-100 file:px-3 file:font-sans file:text-ui file:text-ink",
          "aria-invalid:border-destaque aria-invalid:shadow-erro",
          "disabled:cursor-not-allowed disabled:border-dashed disabled:bg-mist-100 disabled:file:cursor-not-allowed",
          className
        )}
      />
      {campo.mensagem && <FieldErrorMessage id={campo.erroId}>{campo.mensagem}</FieldErrorMessage>}
    </>
  )
}

export { Input }
export type { InputProps }
