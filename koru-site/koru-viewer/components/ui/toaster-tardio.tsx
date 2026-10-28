"use client"

import dynamic from "next/dynamic"

/*
 * Toaster montado no layout raiz, mas baixado à parte (PERF-03): no leitor
 * quase nunca há aviso, então o sonner não entra no JS da primeira carga.
 * Quem chama `toast` (admin, Gerar post) já importa o módulo e o carrega.
 */
const Toaster = dynamic(() => import("./toast").then((m) => m.Toaster), { ssr: false })

export function ToasterTardio() {
  return <Toaster />
}
