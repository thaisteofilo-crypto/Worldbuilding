"use client"

import * as React from "react"

import { cn } from "@/lib/utils"

/*
 * Caixa de marcar: caixa de 24px desenhada pelo sistema (checkbox-box em
 * tokens/components/actions-forms.css), com o mesmo contorno do radio e do
 * switch (--control-border), dentro de um alvo de 44px; o rótulo inteiro é clicável. Com `label`, renderiza a caixa e o
 * texto. Sem `label`, renderiza só a caixa (data-slot="checkbox"), para
 * compor com Field/Label via id/htmlFor ou FieldLabel. `indeterminate` liga o
 * estado misto do navegador. Erro: aria-invalid desenha o contorno e a sombra
 * de erro. Desabilitado: contorno e fundo apagados, cursor de bloqueio; sem
 * opacidade.
 */
interface CheckboxProps extends Omit<React.ComponentProps<"input">, "type" | "children"> {
  /** Texto do rótulo (diz o que acontece ao marcar). Sem ele, só a caixa. */
  label?: React.ReactNode
  /** Estado misto (ex.: "marcar todas" com parte selecionada). */
  indeterminate?: boolean
}

const BOX_CLASS =
  "peer checkbox-box focus-ring relative shrink-0 before:absolute before:left-1/2 before:top-1/2 before:size-(--touch-target) before:-translate-x-1/2 before:-translate-y-1/2 before:content-[''] cursor-pointer aria-invalid:shadow-inset-error disabled:cursor-not-allowed"

function Checkbox({ label, indeterminate, className, ref, ...props }: CheckboxProps) {
  const inner = React.useRef<HTMLInputElement | null>(null)

  React.useEffect(() => {
    if (inner.current) inner.current.indeterminate = Boolean(indeterminate)
  }, [indeterminate])

  const setRef = React.useCallback(
    (node: HTMLInputElement | null) => {
      inner.current = node
      if (typeof ref === "function") ref(node)
      else if (ref) ref.current = node
    },
    [ref]
  )

  if (label === undefined) {
    return <input ref={setRef} type="checkbox" data-slot="checkbox" className={cn(BOX_CLASS, className)} {...props} />
  }

  return (
    <label
      data-slot="checkbox"
      className={cn("flex min-h-(--touch-target) cursor-pointer items-center gap-3 text-ui font-medium", className)}
    >
      <span className="-ml-2.5 inline-flex size-(--touch-target) shrink-0 items-center justify-center">
        <input ref={setRef} type="checkbox" data-slot="checkbox-input" className={BOX_CLASS} {...props} />
      </span>
      {label}
    </label>
  )
}

export { Checkbox }
export type { CheckboxProps }
