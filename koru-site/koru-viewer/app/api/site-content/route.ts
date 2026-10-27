import { NextRequest, NextResponse } from "next/server"
import { createAdminClient } from "@/lib/supabase/admin"
import { readLocalState, writeLocalState } from "@/lib/local-state"
import { revalidatePublicSite } from "@/lib/revalidate"
import { erroHumano, exigirAdmin } from "@/lib/production-guard"

export const revalidate = 30

const CACHE_HEADERS = { "Cache-Control": "s-maxage=30, stale-while-revalidate=60" }

export async function GET() {
  // Try Supabase first; fall back to local file if table doesn't exist
  try {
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
  const negado = await exigirAdmin()
  if (negado) return negado
  const { key, value } = await req.json().catch(() => ({}))
  if (typeof key !== "string" || !key || typeof value !== "string") {
    return erroHumano("Não reconheci este texto. Recarregue a página e tente de novo.")
  }

  // Try local file first (no-op in production, where FS is read-only)
  const localOk = writeLocalState(key, value)

  // Try Supabase
  let supabaseOk = false
  try {
    const admin = createAdminClient()
    const { error } = await admin.from("site_content").upsert({ key, value }, { onConflict: "key" })
    supabaseOk = !error
  } catch {
    /* sem banco: vale o arquivo local (só em desenvolvimento) */
  }

  if (!localOk && !supabaseOk) {
    return erroHumano("Não deu para salvar agora. Tente de novo em instantes.", 500)
  }

  revalidatePublicSite()
  return NextResponse.json({ ok: true })
}
