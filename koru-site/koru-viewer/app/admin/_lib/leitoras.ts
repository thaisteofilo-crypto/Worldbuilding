import "server-only"

import type { AbandonoParagrafo, FunilObra, IdParagrafo, PeriodoLeitoras, ResumoLeitoras } from "@/lib/contracts"
import { getAbandono, getOrigensBrutas, getResumoLeitoras } from "@/lib/data/audience"
import { getCatalogo } from "@/lib/data/catalog"
import { isOffline } from "@/lib/offline"
import { requireAdmin } from "@/lib/auth/require-admin"
import { createAdminDb } from "@/lib/supabase/admin"

/*
 * Dados do painel "Leitoras" (ANL-03, ADM-13). Em produção vêm só do
 * servidor (requireAdmin + RPCs painel_*). Em KORU_OFFLINE=1 há um exemplo
 * fixo, realista e com os casos difíceis, para conferir a tela:
 *   - "Hoje" vem vazio (estado vazio);
 *   - 7 e 30 dias têm rankings diferentes (a ordem muda com o período);
 *   - uma obra com 0 terminaram e uma com menos de 5 aberturas (amostra pequena);
 *   - origens brutas como o banco grava (l.instagram.com, com.google.android…),
 *     juntadas por rede em agruparOrigens().
 * `?simular=erro` (só offline) força o estado de erro da tela.
 */

export function periodoValido(v: string | undefined): PeriodoLeitoras {
  return v === "hoje" || v === "30d" ? v : "7d"
}

/* ─── Origens juntadas por rede ─────────────────────────────────────── */

export const GRUPOS_ORIGEM = ["Instagram", "Substack", "WhatsApp", "Threads", "X", "Google", "Direto", "Outros"] as const
export type GrupoOrigem = (typeof GRUPOS_ORIGEM)[number]

/** "l.instagram.com", "instagram", "com.instagram.android" → "Instagram"; e assim por diante. */
export function grupoDaOrigem(bruta: string | null | undefined): GrupoOrigem {
  const o = (bruta ?? "").trim().toLowerCase()
  if (!o || o === "direto" || o === "direct" || o === "(direct)" || o === "none") return "Direto"
  if (/(^|\.)instagram(\.|$)|^ig$|com\.instagram/.test(o)) return "Instagram"
  if (/substack/.test(o)) return "Substack"
  if (/whatsapp|(^|\.)wa\.me$|^wa$/.test(o)) return "WhatsApp"
  if (/(^|\.)threads\.(net|com)$|^threads$/.test(o)) return "Threads"
  if (/^x$|(^|\.)x\.com$|(^|\.)twitter\.com$|^t\.co$|^twitter$/.test(o)) return "X"
  if (/(^|\.)google(\.|$)|com\.google|googlequicksearchbox/.test(o)) return "Google"
  return "Outros"
}

/** Junta as origens brutas nos grupos (no máximo 8), do maior para o menor ("Outros" sempre por último). */
export function agruparOrigens(brutas: readonly { origem: string; visitas: number }[]): ResumoLeitoras["origens"] {
  const soma = new Map<GrupoOrigem, number>()
  for (const b of brutas) {
    const g = grupoDaOrigem(b.origem)
    soma.set(g, (soma.get(g) ?? 0) + Math.max(0, Number(b.visitas) || 0))
  }
  return [...soma.entries()]
    .filter(([, v]) => v > 0)
    .sort(([ga, a], [gb, b]) => (ga === "Outros" ? 1 : gb === "Outros" ? -1 : b - a || ga.localeCompare(gb)))
    .map(([origem, visitas]) => ({ origem, visitas }))
}

/* ─── Exemplo offline ───────────────────────────────────────────────── */

type Linha = [slug: string, abriram: number, comecaram: number, metade: number, terminaram: number, ouviram: number]

const OBRAS_7D: Linha[] = [
  ["biblia/manifesto", 38, 30, 24, 19, 3],
  ["biblia/parte-00", 22, 18, 12, 9, 1],
  ["biblia/parte-01", 17, 13, 7, 4, 0],
  ["biblia/parte-02", 9, 7, 4, 2, 0],
  ["contos/temiku", 21, 17, 13, 12, 5],
  ["contos/amara", 14, 11, 7, 6, 2],
  ["contos/oruku", 6, 4, 1, 0, 0],
  ["contos/beku", 3, 3, 3, 3, 1],
  ["livro/01", 30, 22, 13, 9, 4],
  ["livro/02", 11, 8, 5, 3, 1],
]

const OBRAS_30D: Linha[] = [
  ["biblia/manifesto", 104, 86, 71, 58, 9],
  ["biblia/parte-00", 63, 51, 36, 27, 4],
  ["biblia/parte-01", 48, 37, 22, 14, 2],
  ["biblia/parte-02", 29, 21, 12, 7, 1],
  ["biblia/parte-03", 12, 9, 5, 3, 0],
  ["contos/temiku", 61, 48, 37, 31, 12],
  ["contos/amara", 44, 35, 24, 20, 7],
  ["contos/oruku", 19, 13, 5, 2, 1],
  ["contos/beku", 8, 7, 6, 5, 2],
  ["livro/01", 87, 63, 38, 24, 10],
  ["livro/02", 33, 24, 15, 10, 3],
  ["livro/03", 4, 3, 1, 0, 0],
]

const ORIGENS_7D = [
  { origem: "instagram", visitas: 31 },
  { origem: "l.instagram.com", visitas: 22 },
  { origem: "direto", visitas: 29 },
  { origem: "substack", visitas: 14 },
  { origem: "koru.substack.com", visitas: 6 },
  { origem: "google", visitas: 9 },
  { origem: "com.google.android.googlequicksearchbox", visitas: 4 },
  { origem: "whatsapp", visitas: 7 },
  { origem: "t.co", visitas: 2 },
  { origem: "threads.net", visitas: 2 },
]

const ORIGENS_30D = [
  { origem: "instagram", visitas: 88 },
  { origem: "l.instagram.com", visitas: 61 },
  { origem: "direto", visitas: 97 },
  { origem: "substack", visitas: 58 },
  { origem: "koru.substack.com", visitas: 21 },
  { origem: "google", visitas: 33 },
  { origem: "com.google.android.googlequicksearchbox", visitas: 12 },
  { origem: "whatsapp", visitas: 26 },
  { origem: "t.co", visitas: 5 },
  { origem: "threads.net", visitas: 9 },
]

const TOTAIS = {
  "7d": { entraram: 126, leram: 54, terminaram: 27, voltaram: 9 },
  "30d": { entraram: 389, leram: 171, terminaram: 82, voltaram: 23 },
} as const

async function exemplo(periodo: PeriodoLeitoras): Promise<{ resumo: ResumoLeitoras; brutas: { origem: string; visitas: number }[] }> {
  const atualizadoEm = new Date().toISOString()
  if (periodo === "hoje") {
    return {
      resumo: { periodo, entraram: 0, leram: 0, terminaram: 0, voltaram: 0, obras: [], origens: [], atualizadoEm },
      brutas: [],
    }
  }
  const catalogo = new Map((await getCatalogo()).map((o) => [o.slug, o]))
  const linhas = periodo === "7d" ? OBRAS_7D : OBRAS_30D
  const obras: FunilObra[] = linhas.map(([slug, abriram, comecaram, metade, terminaram, ouviram]) => {
    const o = catalogo.get(slug)
    return { slug, titulo: o?.titulo ?? slug, personagem: o?.personagem ?? null, abriram, comecaram, metade, terminaram, ouviram }
  })
  const brutas = periodo === "7d" ? ORIGENS_7D : ORIGENS_30D
  return { resumo: { periodo, ...TOTAIS[periodo], obras, origens: [], atualizadoEm }, brutas }
}

/** Resumo do período com as origens já juntadas por rede (no máximo 8 grupos). */
export async function resumoLeitoras(periodo: PeriodoLeitoras, { simularErro = false } = {}): Promise<ResumoLeitoras> {
  if (isOffline()) {
    if (simularErro) throw new Error("Simulação de erro do painel (offline)")
    const { resumo, brutas } = await exemplo(periodo)
    return { ...resumo, origens: agruparOrigens(brutas) }
  }
  const resumo = await getResumoLeitoras(periodo)
  const brutas = (await getOrigensBrutas(periodo)) ?? resumo.origens
  return { ...resumo, origens: agruparOrigens(brutas) }
}

/** Onde as leitoras param numa obra, por parágrafo (ordem do texto). */
export async function abandonoDe(slug: string, periodo: PeriodoLeitoras, paragrafos: number): Promise<AbandonoParagrafo[]> {
  if (!isOffline()) return getAbandono(slug, periodo)
  if (periodo === "hoje" || paragrafos === 0) return []
  const obra = (periodo === "7d" ? OBRAS_7D : OBRAS_30D).find(([s]) => s === slug)
  if (!obra) return []
  // Exemplo determinístico: picos perto do começo, no meio e perto do fim.
  const saidas = obra[1] - obra[4]
  const picos = [0.06, 0.18, 0.45, 0.62, 0.8, 0.9].map((f) => Math.min(paragrafos - 1, Math.floor(paragrafos * f)))
  const pesos = [0.3, 0.12, 0.25, 0.08, 0.15, 0.1]
  const porParagrafo = new Map<number, number>()
  picos.forEach((p, i) => porParagrafo.set(p, (porParagrafo.get(p) ?? 0) + Math.round(saidas * pesos[i])))
  return [...porParagrafo.entries()]
    .sort(([a], [b]) => a - b)
    .map(([p, n]) => ({ paragrafo: `p-${p + 1}` as IdParagrafo, pararamAqui: n }))
    .filter((a) => a.pararamAqui > 0)
}

/* ─── Contas (antes Site → Cadastros) ───────────────────────────────── */

export interface ContaLeitora {
  id: string
  nome: string | null
  email: string
  desde: string
}

/** Quem criou conta no site, da mais recente à mais antiga. null = não deu para ler agora. */
export async function listarContas(): Promise<ContaLeitora[] | null> {
  await requireAdmin()
  if (isOffline()) return []
  try {
    const { data, error } = await createAdminDb().auth.admin.listUsers({ perPage: 500 })
    if (error) return null
    return (data?.users ?? [])
      .map((u) => ({
        id: u.id,
        nome: (u.user_metadata?.name as string | undefined) ?? null,
        email: u.email ?? "",
        desde: u.created_at,
      }))
      .sort((a, b) => Date.parse(b.desde) - Date.parse(a.desde))
  } catch {
    return null
  }
}
