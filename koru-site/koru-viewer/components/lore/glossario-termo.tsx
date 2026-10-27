"use client"

/*
 * STUB P0 → dono na onda 1: P3.
 * Assinatura final congelada: `GlossarioTermo({ termo, children })`.
 * Marca a primeira ocorrência de um termo do glossário no texto; a P3 abre
 * o sheet (mobile) ou popover (desktop) sem navegar.
 * Provisório: devolve o texto como está.
 */

import * as React from "react"

export interface GlossarioTermoProps {
  /** Termo canônico em lib/glossary.ts (ex.: "Bomi Veh"). */
  termo: string
  children: React.ReactNode
}

export function GlossarioTermo({ children }: GlossarioTermoProps) {
  return <>{children}</>
}
