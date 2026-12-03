"use client"

import { MagnifyingGlassIcon } from "@phosphor-icons/react"

import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { abrirBusca } from "@/components/busca/busca-sheet"

/*
 * Ação "Buscar no Korú" (R6, PAR-04): abre a mesma busca do atalho "/" ou
 * Ctrl+K (BuscaGlobal, montada pelo cabeçalho). Usada no 404 de dentro do
 * leitor, onde levar a "/" ou à Bíblia repetiria a marca ou a porta do topo.
 */
export function BotaoBuscar({ className, variant = "primaria" }: { className?: string; variant?: "primaria" | "secundaria" }) {
  return (
    <Button variant={variant} onClick={() => abrirBusca()} className={cn(className)}>
      <MagnifyingGlassIcon aria-hidden="true" className="size-5" />
      Buscar no Korú
    </Button>
  )
}
