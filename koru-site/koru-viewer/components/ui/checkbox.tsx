"use client"

import * as React from "react"

import { cn } from "@/lib/utils"

/*
 * Caixa de marcar (UI-02: nenhum <input> cru fora de components/ui).
 * A caixa nativa de 24px na cor da tinta (accent-ink), dentro de um alvo de
 * 44px; o rótulo inteiro é clicável. Foco: o contorno de 2px da base.
 * Com `rotulo`, renderiza a caixa e o texto (uso original). Sem `rotulo`,
 * renderiza só a caixa (data-slot="checkbox"), para compor com Field/Label
 * (estrutura do legacy: caixa solta + rótulo à parte) via id/htmlFor ou
 * FieldLabel. `indeterminate` liga o estado misto do navegador. Erro:
 * aria-invalid desenha o fio e a sombra de erro ao redor da caixa.
 * Desabilitado: só o cursor muda e a caixa nativa fica acinzentada pelo
 * navegador; sem opacity-50 (IDV-03).
 */
interface CheckboxProps extends Omit<React.ComponentProps<"input">, "type" | "children"> {
  /** Texto do rótulo (diz o que acontece ao marcar). Sem ele, só a caixa. */
  rotulo?: React.ReactNode
  /** Estado misto (ex.: "marcar todas" com parte selecionada). */
  indeterminate?: boolean
}

const CLASSE_CAIXA =
  "peer size-6 shrink-0 cursor-pointer accent-ink aria-invalid:rounded-sm aria-invalid:shadow-erro disabled:cursor-not-allowed"

export function Checkbox({ rotulo, indeterminate, className, ref, ...props }: CheckboxProps) {
  const interno = React.useRef<HTMLInputElement | null>(null)

  React.useEffect(() => {
    if (interno.current) interno.current.indeterminate = Boolean(indeterminate)
  }, [indeterminate])

  const definirRef = React.useCallback(
    (no: HTMLInputElement | null) => {
      interno.current = no
      if (typeof ref === "function") ref(no)
      else if (ref) ref.current = no
    },
    [ref]
  )

  if (rotulo === undefined) {
    return <input ref={definirRef} type="checkbox" data-slot="checkbox" className={cn(CLASSE_CAIXA, className)} {...props} />
  }

  return (
    <label data-slot="checkbox" className={cn("flex min-h-11 cursor-pointer items-center gap-3 text-ui font-medium", className)}>
      <span className="-ml-2.5 inline-flex size-11 shrink-0 items-center justify-center">
        <input ref={definirRef} type="checkbox" data-slot="checkbox-input" className={CLASSE_CAIXA} {...props} />
      </span>
      {rotulo}
    </label>
  )
}

export type { CheckboxProps }
