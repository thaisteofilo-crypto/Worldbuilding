import { NextRequest, NextResponse } from "next/server"
import { createAdminClient } from "@/lib/supabase/admin"
import { readLocalState, writeLocalState } from "@/lib/local-state"
import { revalidatePublicSite } from "@/lib/revalidate"

export const revalidate = 30

// Modo sem banco (só fora de produção): lê e grava apenas o estado local.
const OFFLINE = process.env.KORU_OFFLINE === "1" && process.env.NODE_ENV !== "production"

const CACHE_HEADERS = { "Cache-Control": "s-maxage=30, stale-while-revalidate=60" }

export async function GET() {
  // Try Supabase first; fall back to local file if table doesn't exist
  if (!OFFLINE) try {
    const admin = createAdminClient()
    const { data, error } = await admin
      .from("site_content")
      .select("key, value, updated_at")
      .order("key")

    if (!error && data) {
      // Merge: local file wins when keys overlap (it's written synchronously on every PATCH;
      // Supabase upsert can fail silently and return stale values).
      const localState = readLocalState()
      const localKeys = new Set(Object.keys(localState))
      const fromSupabase = data.filter((r) => !localKeys.has(r.key))
      const fromLocal = Object.entries(localState).map(([key, value]) => ({ key, value, updated_at: null }))
      return NextResponse.json({ content: [...fromSupabase, ...fromLocal] }, { headers: CACHE_HEADERS })
    }
  } catch { /* ignore */ }

  // Full fallback: local state only
  const localState = readLocalState()
  const content = Object.entries(localState).map(([key, value]) => ({ key, value, updated_at: null }))
  return NextResponse.json({ content }, { headers: CACHE_HEADERS })
}

export async function PATCH(req: NextRequest) {
  const { key, value } = await req.json()
  if (!key) return NextResponse.json({ error: "key is required" }, { status: 400 })

  // Try local file first (no-op in production, where FS is read-only)
  const localOk = writeLocalState(key, value)

  // Try Supabase
  let supabaseOk = false
  let supabaseError: string | null = null
  if (OFFLINE) supabaseError = "offline"
  else try {
    const admin = createAdminClient()
    const { error } = await admin.from("site_content").upsert({ key, value }, { onConflict: "key" })
    if (error) supabaseError = error.message
    else supabaseOk = true
  } catch (e) {
    supabaseError = e instanceof Error ? e.message : String(e)
  }

  if (!localOk && !supabaseOk) {
    return NextResponse.json(
      { error: "Não deu para guardar agora. Confira a conexão com o banco em Configurações e tente de novo.", supabaseError },
      { status: 500 }
    )
  }

  revalidatePublicSite()
  return NextResponse.json({ ok: true, localOk, supabaseOk, supabaseError })
}
