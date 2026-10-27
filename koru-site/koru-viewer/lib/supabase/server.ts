import "server-only"

import { createServerClient } from "@supabase/ssr"
import type { SupabaseClient } from "@supabase/supabase-js"
import { cookies } from "next/headers"
import { isOffline } from "@/lib/offline"
import type { Database } from "./database.types"
import { createOfflineClient } from "./offline"

export type ServerClient = SupabaseClient<Database>

/**
 * Cliente da leitora logada (chave anon + cookies de sessão), criado por
 * request. A RLS vale: só enxerga o que a leitora pode ver.
 */
export async function createClient(): Promise<ServerClient> {
  // KORU_OFFLINE=1 (só em dev): sem rede, sessão vazia.
  if (isOffline()) return createOfflineClient() as ServerClient
  const cookieStore = await cookies()
  return createServerClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll()
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) => cookieStore.set(name, value, options))
          } catch {
            // Server Component: quem renova o cookie é o proxy.
          }
        },
      },
    }
  )
}

/** id da leitora logada, validado por getClaims() (nunca getSession()). */
export async function getUserId(): Promise<string | null> {
  if (isOffline()) return null
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) return null
  try {
    const supabase = await createClient()
    const { data } = await supabase.auth.getClaims()
    const sub = data?.claims?.sub
    return typeof sub === "string" ? sub : null
  } catch {
    return null
  }
}
