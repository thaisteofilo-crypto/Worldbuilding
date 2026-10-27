import "server-only"

import { createClient, type SupabaseClient } from "@supabase/supabase-js"
import { isOffline } from "@/lib/offline"
import type { Database } from "./database.types"
import { createOfflineClient } from "./offline"

export type AdminClient = SupabaseClient<Database>

/**
 * Cliente tipado com service role (ignora a RLS). Só no servidor (SEG-01) e
 * criado por chamada, nunca global (SUP-03). Use depois de requireAdmin()
 * quando a operação for da autora, ou em rotinas do servidor (ingestão,
 * signed URL, catálogo).
 */
export function createAdminDb(): AdminClient {
  // KORU_OFFLINE=1 (só em dev): sem rede, dados vazios.
  if (isOffline()) return createOfflineClient() as AdminClient
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const chave = process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!url || !chave) throw new Error("Supabase sem configuração no servidor.")
  return createClient<Database>(url, chave, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  })
}

/**
 * @deprecated Transição da onda 1: o admin antigo (P5) ainda usa tabelas e
 * colunas que o banco novo não tem (documents, exec_sql, user_agent). Código
 * novo usa createAdminDb(). A P8 apaga este export quando não houver import.
 */
export function createAdminClient(): SupabaseClient {
  return createAdminDb() as unknown as SupabaseClient
}

/** true quando o servidor tem as chaves do Supabase (ou está offline em dev). */
export function supabaseConfigurado(): boolean {
  return isOffline() || Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY)
}
