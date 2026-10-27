import "server-only"

/*
 * STUB P0 → dono na onda 1: P6 (segurança).
 * Assinatura final congelada: `requireAdmin()` e `isAdmin()`.
 * A P6 implementa com getClaims() + profiles.role = 'admin'.
 * Retorno neutro: nega tudo. Exceção: KORU_OFFLINE=1 em desenvolvimento
 * (nunca em produção) libera, para o admin abrir sem Supabase.
 */

import { isOffline } from "@/lib/offline"

export interface SessaoAdmin {
  userId: string
  email: string | null
}

/** Erro lançado quando quem chama não é admin. Handlers devolvem 403. */
export class AcessoNegado extends Error {
  constructor(mensagem = "Você não tem acesso a esta área.") {
    super(mensagem)
    this.name = "AcessoNegado"
  }
}

/** Garante que a requisição é de uma admin; senão lança AcessoNegado. */
export async function requireAdmin(): Promise<SessaoAdmin> {
  if (isOffline()) return { userId: "offline", email: null }
  throw new AcessoNegado()
}

/** Versão sem exceção, para decidir o que mostrar. */
export async function isAdmin(): Promise<boolean> {
  try {
    await requireAdmin()
    return true
  } catch {
    return false
  }
}
