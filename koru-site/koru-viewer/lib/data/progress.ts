"use server"

/*
 * STUB P0 → dono na onda 1: P6.
 * Server Actions (podem ser chamadas do cliente pela P2 em retomada.tsx).
 * Assinaturas finais congeladas. A P6 grava em `reading_progress` com upsert
 * (o mais recente vence) para leitoras com conta.
 * Retorno neutro: sem progresso no banco.
 */

import type { ProgressoLeitura } from "@/lib/contracts"

/** Progresso salvo da leitora logada para a obra; null sem conta ou sem registro. */
export async function getProgresso(slug: string): Promise<ProgressoLeitura | null> {
  void slug
  return null
}

/** Grava o progresso da leitora logada (sem conta: não faz nada). */
export async function salvarProgresso(progresso: ProgressoLeitura): Promise<void> {
  void progresso
}
