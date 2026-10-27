import "server-only"

import { timingSafeEqual } from "node:crypto"

/**
 * Confere o segredo de revalidação (REVALIDATE_SECRET) enviado pelo pg_cron
 * em `Authorization: Bearer <segredo>`. Comparação em tempo constante.
 */
export function segredoDeRevalidacaoConfere(cabecalho: string | null): boolean {
  const segredo = process.env.REVALIDATE_SECRET
  if (!segredo || segredo.length < 32 || !cabecalho?.startsWith("Bearer ")) return false
  const recebido = Buffer.from(cabecalho.slice(7))
  const esperado = Buffer.from(segredo)
  return recebido.length === esperado.length && timingSafeEqual(recebido, esperado)
}
