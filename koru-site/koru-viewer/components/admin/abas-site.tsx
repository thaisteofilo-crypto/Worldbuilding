"use client"

import { usePathname } from "next/navigation"

import { Abas, abasSite } from "./abas"

/* Abas de Site com a atual vinda da rota (Imagens marca também capas, retratos e "ver no site"; Contas, os cadastros). */
export function AbasSite({ esperando }: { esperando: number }) {
  const atual = usePathname() ?? "/admin/arquivo"
  return <Abas rotulo="Partes do site" itens={abasSite(esperando)} atual={atual} encaixar />
}
