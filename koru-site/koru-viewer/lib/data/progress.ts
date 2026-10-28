"use server"

/*
 * Server Actions de progresso (LEI-02), chamadas pela P2 em retomada.tsx.
 * Só para leitora com conta; sem conta não faz nada (o localStorage basta).
 * Grava por RPC salvar_progresso: upsert em que o registro mais recente
 * vence, com a RLS da própria leitora (nunca service role).
 */

import type { IdParagrafo, ProgressoLeitura } from "@/lib/contracts"
import { createClient, getUserId } from "@/lib/supabase/server"

const SLUG = /^(livro|contos|biblia)\/[a-z0-9-]+$/
const PARAGRAFO = /^p-\d{1,5}$/

/** Progresso salvo da leitora logada para a obra; null sem conta ou sem registro. */
export async function getProgresso(slug: string): Promise<ProgressoLeitura | null> {
  if (!SLUG.test(slug)) return null
  const userId = await getUserId()
  if (!userId) return null
  try {
    const supabase = await createClient()
    const { data } = await supabase
      .from("reading_progress")
      .select("slug, paragrafo, pct, audio_t, atualizado_em")
      .eq("user_id", userId)
      .eq("slug", slug)
      .maybeSingle()
    if (!data) return null
    return {
      slug: data.slug,
      paragrafo: data.paragrafo as IdParagrafo,
      pct: data.pct,
      audioT: data.audio_t,
      atualizadoEm: data.atualizado_em,
    }
  } catch {
    return null
  }
}

/**
 * A leitura mais recente da leitora logada, de qualquer obra (P8). Serve ao
 * "Continuar" da home quando o aparelho não tem progresso (LEI-02 entre
 * aparelhos). null sem conta ou sem registro.
 */
export async function getUltimoProgresso(): Promise<ProgressoLeitura | null> {
  const userId = await getUserId()
  if (!userId) return null
  try {
    const supabase = await createClient()
    const { data } = await supabase
      .from("reading_progress")
      .select("slug, paragrafo, pct, audio_t, atualizado_em")
      .eq("user_id", userId)
      .order("atualizado_em", { ascending: false })
      .limit(1)
      .maybeSingle()
    if (!data || !SLUG.test(data.slug)) return null
    return {
      slug: data.slug,
      paragrafo: data.paragrafo as IdParagrafo,
      pct: data.pct,
      audioT: data.audio_t,
      atualizadoEm: data.atualizado_em,
    }
  } catch {
    return null
  }
}

/** Grava o progresso da leitora logada (sem conta: não faz nada). */
export async function salvarProgresso(progresso: ProgressoLeitura): Promise<void> {
  if (!progresso || !SLUG.test(progresso.slug) || !PARAGRAFO.test(progresso.paragrafo)) return
  const quando = Date.parse(progresso.atualizadoEm)
  if (Number.isNaN(quando) || !Number.isFinite(progresso.pct)) return
  const userId = await getUserId()
  if (!userId) return
  try {
    const supabase = await createClient()
    await supabase.rpc("salvar_progresso", {
      p_slug: progresso.slug,
      p_paragrafo: progresso.paragrafo,
      p_pct: Math.min(Math.max(progresso.pct, 0), 1),
      p_atualizado_em: new Date(quando).toISOString(),
      ...(typeof progresso.audioT === "number" && progresso.audioT >= 0 ? { p_audio_t: progresso.audioT } : {}),
    })
  } catch {
    // Falhou o banco: o localStorage da leitora continua valendo.
  }
}
