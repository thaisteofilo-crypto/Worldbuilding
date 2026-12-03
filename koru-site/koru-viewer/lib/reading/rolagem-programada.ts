import { rolarAteParagrafo } from "@/lib/reading/observador-paragrafos"

/*
 * Rolagem feita pelo acompanhamento da voz (Imersivo), não pela leitora.
 * Fica fora de imersivo.tsx para a CromoLeitura consultar sem levar o
 * Imersivo para o JS inicial (PERF-03): ele só baixa com áudio publicado.
 */

let programadaAte = 0

/** A rolagem atual foi feita pelo acompanhamento (não pela leitora)? */
export function rolagemProgramada(): boolean {
  return performance.now() < programadaAte
}

export function rolarProgramado(id: string) {
  // Janela em que a rolagem é do acompanhamento (a CromoLeitura não reage).
  programadaAte = performance.now() + 1200
  rolarAteParagrafo(id, true)
}
