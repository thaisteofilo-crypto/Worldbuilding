import * as React from "react"

import { cn } from "@/lib/utils"
import { coresDoPersonagem } from "@/lib/characters"

/*
 * Bolinha de personagem (05 §9.10): 12px, fio de 1px preto, cor chapada.
 * A cor nunca é o único portador de significado (A11Y-07): `label` é
 * obrigatória no tipo. Por padrão o nome entra só para leitor de tela; use
 * `mostrarNome` quando o nome também deve aparecer ao lado.
 */
export interface CharacterDotProps extends Omit<React.ComponentProps<"span">, "children"> {
  /** Nome acessível (ex.: "Amara"). Obrigatório. */
  label: string
  /** Slug do personagem; a cor vem de lib/characters.ts. */
  personagem?: string
  /** Cor explícita (token `var(--color-*)`) quando não é personagem. */
  cor?: string
  /** "md" = 12px (padrão), "sm" = 8px para listas densas no mobile. */
  tamanho?: "sm" | "md"
  /** Mostra o nome visível ao lado da bolinha. */
  mostrarNome?: boolean
  /** Quando o nome já está no texto ao lado, esconde a bolinha da árvore acessível. */
  decorativa?: boolean
}

export function CharacterDot({
  label,
  personagem,
  cor,
  tamanho = "md",
  mostrarNome = false,
  decorativa = false,
  className,
  ...props
}: CharacterDotProps) {
  const fundo = cor ?? (personagem ? coresDoPersonagem(personagem)?.dot : undefined) ?? "var(--color-paper)"
  const bolinha = (
    <span
      aria-hidden="true"
      className={cn(
        "inline-block shrink-0 rounded-full border border-ink",
        tamanho === "sm" ? "size-2" : "size-3"
      )}
      style={{ backgroundColor: fundo }}
    />
  )

  if (mostrarNome) {
    return (
      <span data-slot="character-dot" className={cn("inline-flex items-center gap-1.5", className)} {...props}>
        {bolinha}
        <span>{label}</span>
      </span>
    )
  }

  return (
    <span data-slot="character-dot" className={cn("inline-flex items-center", className)} {...props}>
      {bolinha}
      {!decorativa && <span className="sr-only">{label}</span>}
    </span>
  )
}
