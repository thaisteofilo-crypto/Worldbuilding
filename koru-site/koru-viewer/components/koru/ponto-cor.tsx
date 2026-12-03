import * as React from "react"

import { cn } from "@/lib/utils"

/*
 * A bolinha de cor (05 §9.10) sem a tabela de personagens: 12px (8px em
 * "sm"), fio de 1px preto, cor chapada. CharacterDot resolve a cor pelo slug
 * e desenha com ela; onde a cor já vem pronta (sumário do leitor), PontoCor
 * evita levar lib/characters para o JS do cliente (PERF-03).
 */
export function BolinhaCor({ cor, tamanho = "md" }: { cor: string; tamanho?: "sm" | "md" }) {
  return (
    <span
      aria-hidden="true"
      className={cn("inline-block shrink-0 rounded-full border border-ink", tamanho === "sm" ? "size-2" : "size-3")}
      style={{ backgroundColor: cor }}
    />
  )
}

/**
 * Bolinha com a cor explícita. Sem `label`, é decorativa (o nome já está no
 * texto ao lado). Com `label`, o nome vai para o leitor de tela: a cor nunca
 * é o único portador de significado (A11Y-07).
 */
export function PontoCor({ cor, label, className }: { cor: string; label?: string; className?: string }) {
  return (
    <span data-slot="character-dot" className={cn("inline-flex items-center", className)}>
      <BolinhaCor cor={cor} />
      {label ? <span className="sr-only">{label}</span> : null}
    </span>
  )
}
