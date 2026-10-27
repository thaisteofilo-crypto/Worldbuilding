import "server-only"

/*
 * Catálogo editorial (SUP-04). Fonte: documents_catalog, com cache por tag
 * ("catalogo" e "doc:<slug>") invalidado ao publicar, agendar ou desfazer.
 * Sem banco (KORU_OFFLINE=1 ou chaves ausentes) cai no catálogo estático de
 * lib/navigation.ts com tudo "no_ar", o mesmo comportamento de antes.
 */

import { unstable_cache } from "next/cache"
import { requireAdmin } from "@/lib/auth/require-admin"
import { isCharacterSlug } from "@/lib/characters"
import type { EstadoEditorial, Obra, ObraPublicavel, TipoObra } from "@/lib/contracts"
import { CATALOGO, MUNDO, obraPorSlug } from "@/lib/navigation"
import { isOffline } from "@/lib/offline"
import { revalidarObras } from "@/lib/revalidate"
import { createAdminDb, supabaseConfigurado } from "@/lib/supabase/admin"
import type { Tables } from "@/lib/supabase/database.types"

type LinhaCatalogo = Tables<"documents_catalog">

const ESTATICO: readonly Obra[] = [...CATALOGO.livro, ...CATALOGO.contos, ...CATALOGO.biblia]
const ORDEM_SECAO = { livro: 0, contos: 1, biblia: 2 } as const

/* Em dev offline, o admin pode testar publicar/agendar: o estado fica em memória. */
const memoriaOffline = new Map<string, { estado: EstadoEditorial; publicarEm: string | null }>()

const cor = (token: string) => `var(--color-${token})`

function daLinha(l: LinhaCatalogo): ObraPublicavel {
  const obra: Obra = {
    slug: l.slug,
    tipo: l.tipo as TipoObra,
    titulo: l.titulo,
    href: l.href,
    caminho: l.caminho,
    personagem: l.personagem && isCharacterSlug(l.personagem) ? l.personagem : null,
    cores: [cor(l.cor_a), cor(l.cor_b)],
    ordem: l.ordem,
  }
  return { ...obra, estado: l.estado, publicarEm: l.estado === "agendado" ? l.publish_at : null }
}

function estatico(): ObraPublicavel[] {
  return ESTATICO.map((o) => {
    const m = memoriaOffline.get(o.slug)
    return { ...o, estado: m?.estado ?? "no_ar", publicarEm: m?.publicarEm ?? null }
  })
}

function ordenar(obras: ObraPublicavel[]): ObraPublicavel[] {
  return obras.sort((a, b) => {
    const sa = ORDEM_SECAO[a.slug.split("/")[0] as keyof typeof ORDEM_SECAO] ?? 9
    const sb = ORDEM_SECAO[b.slug.split("/")[0] as keyof typeof ORDEM_SECAO] ?? 9
    return sa - sb || a.ordem - b.ordem
  })
}

const lerDoBanco = unstable_cache(
  async (): Promise<ObraPublicavel[] | null> => {
    const { data, error } = await createAdminDb().from("documents_catalog").select("*")
    if (error || !data || data.length === 0) return null
    return ordenar(data.map(daLinha))
  },
  ["documents_catalog:v1"],
  { tags: ["catalogo"], revalidate: 3600 }
)

/** Todas as obras do catálogo, na ordem canônica, com o estado editorial. */
export async function getCatalogo(): Promise<ObraPublicavel[]> {
  if (isOffline() || !supabaseConfigurado()) return estatico()
  try {
    return (await lerDoBanco()) ?? estatico()
  } catch {
    return estatico()
  }
}

/** Slugs do catálogo visíveis para a leitora agora (para proximoDe()). */
export async function getPublicados(): Promise<ReadonlySet<string>> {
  const obras = await getCatalogo()
  return new Set([...obras.filter((o) => o.estado === "no_ar").map((o) => o.slug), MUNDO.slug])
}

/** Uma obra pelo slug do catálogo ou rota; null se não existe. */
export async function getObra(slug: string): Promise<ObraPublicavel | null> {
  const chave = slug.startsWith("/") ? slug.slice(1) : slug
  const obras = await getCatalogo()
  return obras.find((o) => o.slug === chave || o.href === slug) ?? null
}

export interface ResultadoEstado {
  ok: boolean
  /** Estado anterior, para o "Desfazer" do toast. */
  anterior: EstadoEditorial | null
}

/**
 * Muda o estado editorial (publicar agora, agendar, arquivar, voltar a
 * rascunho). Só admin. `publicarEm` (ISO) é obrigatório para "agendado".
 * Para desfazer, chame de novo com o `anterior` devolvido.
 */
export async function definirEstado(
  slug: string,
  estado: EstadoEditorial,
  publicarEm: string | null = null
): Promise<ResultadoEstado> {
  await requireAdmin()

  if (estado === "agendado") {
    const quando = publicarEm ? Date.parse(publicarEm) : NaN
    if (Number.isNaN(quando)) return { ok: false, anterior: null }
  }

  if (isOffline() || !supabaseConfigurado()) {
    if (!obraPorSlug(slug)) return { ok: false, anterior: null }
    const anterior = memoriaOffline.get(slug)?.estado ?? "no_ar"
    memoriaOffline.set(slug, { estado, publicarEm: estado === "agendado" ? publicarEm : null })
    return { ok: true, anterior }
  }

  const db = createAdminDb()
  const { data: atual } = await db.from("documents_catalog").select("estado").eq("slug", slug).maybeSingle()
  if (!atual) return { ok: false, anterior: null }

  const { error } = await db
    .from("documents_catalog")
    .update({ estado, publish_at: estado === "agendado" ? publicarEm : null })
    .eq("slug", slug)
  if (error) return { ok: false, anterior: atual.estado }

  revalidarObras([slug])
  return { ok: true, anterior: atual.estado }
}
