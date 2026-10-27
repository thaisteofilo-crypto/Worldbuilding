import { createBrowserClient } from "@supabase/ssr"
import type { SupabaseClient } from "@supabase/supabase-js"
import type { Database } from "./database.types"
import { createOfflineClient } from "./offline"

export type BrowserClient = SupabaseClient<Database>

/** Cliente do navegador (chave anon; a RLS decide o que aparece). */
export function createClient(): BrowserClient {
  // No navegador KORU_OFFLINE não é visível; em dev sem chaves (modo offline)
  // devolve o cliente vazio em vez de quebrar a tela.
  if (process.env.NODE_ENV !== "production" && !process.env.NEXT_PUBLIC_SUPABASE_URL) {
    return createOfflineClient() as BrowserClient
  }
  return createBrowserClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  )
}
