import "server-only"

/*
 * Autorização da autora (SEG-02). Um único login: a conta Supabase com
 * profiles.role = 'admin'. Sem cookie estático, sem segunda senha.
 * Decide com getClaims() (assinatura do JWT validada), nunca getSession().
 * KORU_OFFLINE=1 em desenvolvimento (nunca em produção) libera, para o
 * admin abrir sem Supabase.
 */

import { cache } from "react"
import { connection } from "next/server"
import { cookies } from "next/headers"
import { COOKIE_ACESSO, hashDaSenha, senhaDoSite, senhaUnica } from "@/lib/acesso"
import { isOffline } from "@/lib/offline"
import { createClient } from "@/lib/supabase/server"

interface SessaoAdmin {
  userId: string
  email: string | null
}

/** Erro lançado quando quem chama não é admin. Handlers devolvem `status`. */
export class AcessoNegado extends Error {
  /** 401 sem login; 403 logada sem papel de admin. */
  readonly status: 401 | 403

  constructor(mensagem = "Você não tem acesso a esta área.", status: 401 | 403 = 403) {
    super(mensagem)
    this.name = "AcessoNegado"
    this.status = status
  }
}

const verificar = cache(async (): Promise<SessaoAdmin> => {
  if (isOffline()) return { userId: "offline", email: null }
  // Sempre por requisição: nunca decidir acesso no pré-render do build.
  await connection()
  // Senha única: sem Supabase, a senha do site (cookie conferido de novo aqui) libera o admin.
  if (senhaUnica()) {
    const cookie = (await cookies()).get(COOKIE_ACESSO)?.value
    if (cookie && cookie === (await hashDaSenha(senhaDoSite()!))) return { userId: "senha-do-site", email: null }
    throw new AcessoNegado("Digite a senha para continuar.", 401)
  }
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
    throw new AcessoNegado()
  }

  const supabase = await createClient()
  const { data, error } = await supabase.auth.getClaims()
  const sub = data?.claims?.sub
  if (error || typeof sub !== "string") {
    throw new AcessoNegado("Entre com a sua conta para continuar.", 401)
  }

  // A própria leitora lê o próprio perfil (RLS); só o banco muda o papel.
  const { data: perfil } = await supabase.from("profiles").select("role").eq("id", sub).maybeSingle()
  if (perfil?.role !== "admin") throw new AcessoNegado()

  const email = data?.claims?.email
  return { userId: sub, email: typeof email === "string" ? email : null }
})

/** Garante que a requisição é de uma admin; senão lança AcessoNegado. */
export async function requireAdmin(): Promise<SessaoAdmin> {
  return verificar()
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
