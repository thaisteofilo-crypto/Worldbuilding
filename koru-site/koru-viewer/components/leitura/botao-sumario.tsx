import * as React from "react"

import type { Obra } from "@/lib/contracts"
import { cn } from "@/lib/utils"
import { corDaObra } from "@/lib/characters"
import { CharacterDot } from "@/components/koru/character-dot"

/*
 * Flutuante "Sumário" do mobile (IDV-09, par story-mobile-reading): no
 * switch-lit é um retângulo com rótulo ("Table of Contents") e bolinhas na
 * cor da história, não um círculo só com ícone. Aqui: retângulo de 48px de
 * altura, raio 6 (radius-sm), fio 1px ink, mist-100 com sombra curta, rótulo
 * "Sumário" visível e a bolinha na cor da obra. O nome acessível é o próprio
 * rótulo; data-slot="abrir-sumario" é o contrato do CSS e dos testes.
 * Repassa props e ref, para servir de filho do SheetTrigger (asChild).
 */
interface BotaoSumarioProps extends React.ComponentProps<"button"> {
  obra: Obra
}

export function BotaoSumario({ obra, className, type, ...props }: BotaoSumarioProps) {
  return (
    <button
      type={type ?? "button"}
      data-slot="abrir-sumario"
      className={cn(
        "inline-flex h-12 shrink-0 items-center gap-2.5 rounded-sm px-4",
        "border border-ink bg-mist-100 font-sans text-ui font-medium text-ink shadow-float",
        "transition-[background-color] duration-150 ease-[ease] hover:bg-mist-200 aria-expanded:bg-mist-200",
        className
      )}
      {...props}
    >
      <span>Sumário</span>
      <CharacterDot label="" decorativa cor={corDaObra(obra)} />
    </button>
  )
}
