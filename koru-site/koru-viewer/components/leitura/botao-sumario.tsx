"use client"

import * as React from "react"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { PontoCor } from "@/components/koru/ponto-cor"
import { useNavegacaoLeitura } from "@/components/leitura/navegacao-leitura"

/*
 * Botão "Sumário" (IDV-09, par story-mobile-reading): no switch-lit é um
 * retângulo com rótulo ("Table of Contents") e bolinhas na cor da história,
 * não um círculo só com ícone. Aqui: o Button secundário (pílula de 48px,
 * fio 1px ink, mist-100; UI-02: nada de botão cru), com sombra curta por
 * flutuar sobre o texto, rótulo "Sumário" visível e a bolinha na cor da
 * obra. O nome acessível é o próprio rótulo; data-slot="abrir-sumario" é o
 * contrato do CSS e dos testes. Repassa props e ref, para servir de filho
 * do SheetTrigger (asChild).
 */
export function BotaoSumario({ className, ...props }: React.ComponentProps<typeof Button>) {
  const { cor } = useNavegacaoLeitura()
  return (
    <Button
      variant="secundaria"
      data-slot="abrir-sumario"
      className={cn("gap-2.5 px-4 shadow-float", className)}
      {...props}
    >
      <span>Sumário</span>
      <PontoCor cor={cor} />
    </Button>
  )
}
