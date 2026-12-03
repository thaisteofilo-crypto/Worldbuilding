import "server-only"

/*
 * Painel "Leitoras" (ANL-03), consumido pela P5. Sempre depois de
 * requireAdmin(). "Hoje" vem dos eventos brutos; 7 e 30 dias das views
 * materializadas (refresh de hora em hora). As MVs ficam no schema privado:
 * só as RPCs painel_* (service role ou admin) leem.
 */

import { requireAdmin } from "@/lib/auth/require-admin"
import type { AbandonoParagrafo, FunilObra, PeriodoLeitoras, ResumoLeitoras } from "@/lib/contracts"
import { isOffline } from "@/lib/offline"
import { createAdminDb, supabaseConfigurado } from "@/lib/supabase/admin"
import { getCatalogo } from "./catalog"

const PERIODOS: readonly PeriodoLeitoras[] = ["hoje", "7d", "30d"]

function vazio(periodo: PeriodoLeitoras): ResumoLeitoras {
  return { periodo, entraram: 0, leram: 0, terminaram: 0, voltaram: 0, obras: [], origens: [], atualizadoEm: null }
}

interface PainelBruto {
  entraram?: number
  leram?: number
  terminaram?: number
  voltaram?: number
  atualizado_em?: string | null
  obras?: { slug: string; abriram: number; comecaram: number; metade: number; terminaram: number; ouviram: number }[]
  origens?: { origem: string; visitas: number }[]
}

export async function getResumoLeitoras(periodo: PeriodoLeitoras): Promise<ResumoLeitoras> {
  await requireAdmin()
  if (!PERIODOS.includes(periodo) || isOffline() || !supabaseConfigurado()) return vazio(periodo)

  const { data, error } = await createAdminDb().rpc("painel_leitoras", { p_periodo: periodo })
  // Erro do banco vira erro da tela (ADM-13/HEU-11: estado de erro com saída), não um "zero" enganoso.
  if (error) throw new Error(`painel_leitoras: ${error.message}`)
  if (!data || typeof data !== "object" || Array.isArray(data)) return vazio(periodo)
  const p = data as PainelBruto

  const catalogo = new Map((await getCatalogo()).map((o) => [o.slug, o]))
  const obras: FunilObra[] = (p.obras ?? []).map((o) => {
    const obra = catalogo.get(o.slug)
    return {
      slug: o.slug,
      titulo: obra?.titulo ?? o.slug,
      personagem: obra?.personagem ?? null,
      abriram: Number(o.abriram),
      comecaram: Number(o.comecaram),
      metade: Number(o.metade),
      terminaram: Number(o.terminaram),
      ouviram: Number(o.ouviram),
    }
  })

  return {
    periodo,
    entraram: Number(p.entraram ?? 0),
    leram: Number(p.leram ?? 0),
    terminaram: Number(p.terminaram ?? 0),
    voltaram: Number(p.voltaram ?? 0),
    obras,
    // Brutas (até 5 do painel antigo); o admin junta por rede em app/admin/_lib/leitoras.ts.
    origens: (p.origens ?? []).map((o) => ({ origem: o.origem, visitas: Number(o.visitas) })),
    atualizadoEm: p.atualizado_em ?? null,
  }
}

/**
 * Todas as origens brutas do período (utm_source ou domínio de quem mandou),
 * pela RPC painel_origens (migração 20261124120000, NÃO testada no banco).
 * null quando a RPC ainda não existe: quem chama cai nas 5 do painel_leitoras.
 */
export async function getOrigensBrutas(periodo: PeriodoLeitoras): Promise<{ origem: string; visitas: number }[] | null> {
  await requireAdmin()
  if (!PERIODOS.includes(periodo) || isOffline() || !supabaseConfigurado()) return null
  const { data, error } = await createAdminDb().rpc("painel_origens" as never, { p_periodo: periodo } as never)
  if (error || !Array.isArray(data)) return null
  return (data as unknown[]).flatMap((linha) => {
    if (!linha || typeof linha !== "object") return []
    const l = linha as { origem?: unknown; visitas?: unknown }
    return typeof l.origem === "string" ? [{ origem: l.origem, visitas: Number(l.visitas) || 0 }] : []
  })
}

/** Onde as leitoras param numa obra, por parágrafo. */
export async function getAbandono(slug: string, periodo: PeriodoLeitoras): Promise<AbandonoParagrafo[]> {
  await requireAdmin()
  if (!PERIODOS.includes(periodo) || isOffline() || !supabaseConfigurado()) return []
  const { data, error } = await createAdminDb().rpc("painel_abandono", { p_slug: slug, p_periodo: periodo })
  if (error || !Array.isArray(data)) return []
  return data.flatMap((linha) => {
    if (!linha || typeof linha !== "object" || Array.isArray(linha)) return []
    const n = Number(linha.paragrafo)
    if (!Number.isInteger(n) || n < 1) return []
    return [{ paragrafo: `p-${n}` as const, pararamAqui: Number(linha.pararam) }]
  })
}
