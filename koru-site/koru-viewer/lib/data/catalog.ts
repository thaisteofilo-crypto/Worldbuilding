import "server-only"

/*
 * STUB P0 → dono na onda 1: P6 (dados).
 * Assinaturas finais congeladas. A P6 lê `documents_catalog` com
 * 'use cache' + cacheTag('doc:<id>') e publica/agenda/desfaz com revalidateTag.
 * Retorno neutro: o catálogo estático de lib/navigation.ts, tudo "no_ar"
 * (o mesmo comportamento de hoje sem chave de publicação).
 */

import type { EstadoEditorial, Obra, ObraPublicavel } from "@/lib/contracts"
import { CATALOGO, MUNDO, obraPorSlug } from "@/lib/navigation"

function comoPublicavel(obras: readonly Obra[]): ObraPublicavel[] {
  return obras.map((o) => ({ ...o, estado: "no_ar", publicarEm: null }))
}

/** Todas as obras do catálogo, na ordem canônica, com o estado editorial. */
export async function getCatalogo(): Promise<ObraPublicavel[]> {
  return comoPublicavel([...CATALOGO.livro, ...CATALOGO.contos, ...CATALOGO.biblia])
}

/** Slugs do catálogo visíveis para a leitora agora (para proximoDe()). */
export async function getPublicados(): Promise<ReadonlySet<string>> {
  const obras = await getCatalogo()
  return new Set([...obras.filter((o) => o.estado === "no_ar").map((o) => o.slug), MUNDO.slug])
}

/** Uma obra pelo slug do catálogo ou rota; null se não existe. */
export async function getObra(slug: string): Promise<ObraPublicavel | null> {
  const obra = obraPorSlug(slug)
  return obra ? { ...obra, estado: "no_ar", publicarEm: null } : null
}

export interface ResultadoEstado {
  ok: boolean
  /** Estado anterior, para o "Desfazer" do toast. */
  anterior: EstadoEditorial | null
}

/** Muda o estado editorial (publicar agora, agendar, arquivar, voltar a rascunho). */
export async function definirEstado(
  slug: string,
  estado: EstadoEditorial,
  publicarEm: string | null = null
): Promise<ResultadoEstado> {
  void slug
  void estado
  void publicarEm
  return { ok: false, anterior: null }
}
