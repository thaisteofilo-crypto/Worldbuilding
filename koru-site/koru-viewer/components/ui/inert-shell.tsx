import * as React from "react"

import { cn } from "@/lib/utils"

/*
 * Casca inerte para esqueletos: presente na tela, sem semântica nem eventos.
 * Estrutura do @overlens/legacy-components/base/inert-shell: aria-busy
 * sempre; button/a ganham aria-disabled e tabIndex -1; href e qualquer on*
 * são removidos; table vai dentro de um role="status". Não tem visual
 * próprio, então não há nada a trocar para o Korú. Banner e MediaCard usam
 * esta casca quando recebem `skeleton`.
 */

/** Elementos aceitos como casca; só os que entram no sistema de esqueletos. */
export type InertShellTag = "div" | "button" | "a" | "article" | "section" | "table"

type StructuralAttrs = {
  className?: string
  style?: React.CSSProperties
  id?: string
  children?: React.ReactNode
}

export type InertShellProps = StructuralAttrs & {
  /**
   * Elemento hospedeiro (padrão "div").
   * - "button": força type="button", aria-disabled e tabIndex -1.
   * - "a": o href é removido.
   * - "table": a tabela leva aria-busy dentro de <div role="status" aria-live="polite">.
   */
  as?: InertShellTag
}

const INTERACTIVE_TAGS = new Set<InertShellTag>(["button", "a"])

/** Chaves sempre removidas; `on*` sai dinamicamente (defesa para quem burla o tipo). */
const ALWAYS_STRIPPED = new Set<string>(["href", "type", "tabIndex", "role", "aria-busy", "aria-disabled", "aria-live"])

function stripUnsafeProps(props: Record<string, unknown>): Record<string, unknown> {
  const out: Record<string, unknown> = {}
  for (const key of Object.keys(props)) {
    if (key.startsWith("on")) continue
    if (ALWAYS_STRIPPED.has(key)) continue
    out[key] = props[key]
  }
  return out
}

export const InertShell = React.forwardRef<HTMLElement, InertShellProps>(function InertShell(props, ref) {
  const { as = "div", className, style, id, children, ...rest } = props

  const safeRest = stripUnsafeProps(rest as Record<string, unknown>)

  const common: Record<string, unknown> = {
    ...safeRest,
    className,
    style,
    id,
    "aria-busy": true,
  }

  if (INTERACTIVE_TAGS.has(as)) {
    common["aria-disabled"] = true
    common.tabIndex = -1
  }

  if (as === "button") {
    common.type = "button"
  }

  if (as === "table") {
    const { className: tableClass, ...tableRest } = common as { className?: string; [k: string]: unknown }
    return (
      <div role="status" aria-live="polite">
        <table ref={ref as React.Ref<HTMLTableElement>} className={cn(tableClass)} {...tableRest}>
          {children}
        </table>
      </div>
    )
  }

  const Tag = as as "div" | "button" | "a" | "article" | "section"
  return (
    <Tag ref={ref as never} className={cn(className)} {...(common as object)}>
      {children}
    </Tag>
  )
})

InertShell.displayName = "InertShell"
