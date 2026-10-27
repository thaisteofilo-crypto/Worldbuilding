import type { Obra } from "./contracts"
import { CORES_OBRA, CORES_PERSONAGEM, isCharacterSlug } from "./characters"

// Centralized navigation data — single source of truth
// Import from here instead of duplicating arrays across components and pages.

export const BIBLIA_ITEMS = [
  { slug: "manifesto", title: "Manifesto" },
  { slug: "parte-00", title: "Introdução · A Língua de Korú" },
  { slug: "parte-01", title: "Física · A Natureza do Akwu" },
  { slug: "parte-02", title: "Geografia · Ikwe e seus Lugares" },
  { slug: "parte-03", title: "Ecossistema · O Ciclo da Memória" },
  { slug: "parte-04", title: "Criaturas · Os Seres de Korú" },
  { slug: "parte-05", title: "Personagens · Quem Habita" },
  { slug: "parte-06", title: "Regras · Os 13 Acordos" },
  { slug: "parte-07", title: "Cultura · Como se Vive" },
  { slug: "parte-08", title: "Linha do Tempo · As Seis Eras" },
  { slug: "glossario-de-koru", title: "Glossário de Korú" },
  { slug: "glossario-de-lugares", title: "Glossário de Lugares" },
]

export const LIVRO_ITEMS = [
  { slug: "01", title: "O que ela é" },
  { slug: "02", title: "Manhãs" },
  { slug: "03", title: "A cidade" },
  { slug: "04", title: "A mentira silenciosa" },
  { slug: "05", title: "Entre o lilás e o cinza" },
  { slug: "06", title: "O que a floresta guarda" },
  { slug: "07", title: "O projeto do fim do luto" },
  { slug: "08", title: "A chuva" },
  { slug: "09", title: "O limiar como morada" },
  { slug: "10", title: "A noite antes" },
  { slug: "11", title: "O que ela paga" },
  { slug: "12", title: "O retorno" },
  { slug: "epilogo", title: "Epílogo" },
]

export const CONTOS_ITEMS = [
  { slug: "temiku", title: "Temiku · Conto de Origem" },
  { slug: "amara", title: "Amara · Conto de Origem" },
  { slug: "oruku", title: "Oruku · Conto de Origem" },
  { slug: "beku", title: "Beku · Conto de Contexto" },
  { slug: "obaru", title: "Obaru · Conto de Contexto" },
  { slug: "kemdi", title: "Kemdi · Conto de Contexto" },
  { slug: "temi", title: "Temi · Conto de Contexto" },
  { slug: "orike", title: "Orike · Conto Especial" },
  { slug: "kairo", title: "Kairo · Conto de Origem" },
]

export const PERSONAGENS_ITEMS = [
  { slug: "temiku", title: "Temiku" },
  { slug: "amara", title: "Amara" },
  { slug: "oruku", title: "Oruku" },
  { slug: "beku", title: "Beku" },
  { slug: "obaru", title: "Obaru" },
  { slug: "kemdi", title: "Kemdi" },
  { slug: "temi", title: "Temi" },
  { slug: "orike", title: "Orike" },
  { slug: "kairo", title: "Kairo" },
]

// Banner config for hero banners — fallbackHue drives the gradient when no image exists
export const BANNER_CONFIG: Record<
  string,
  { fallbackHue: number; videoSrc?: string; imageSrc?: string }
> = {
  "manifesto": { fallbackHue: 30 },
  "parte-00": { fallbackHue: 65 },
  "parte-01": { fallbackHue: 290 },
  "parte-02": { fallbackHue: 140 },
  "parte-03": { fallbackHue: 120 },
  "parte-04": { fallbackHue: 35 },
  "parte-05": { fallbackHue: 220 },
  "parte-06": { fallbackHue: 75 },
  "parte-07": { fallbackHue: 310 },
  "parte-08": { fallbackHue: 50 },
  "glossario-de-koru": { fallbackHue: 200 },
  "glossario-de-lugares": { fallbackHue: 160 },
}

/* ═══════════════════════════════════════════════════════════════════
 * Catálogo de ordem canônica (P0). Fonte da ordem de leitura e do bloco
 * "Próximo" (LEI-03). Estático e seguro para o cliente: não lê o disco.
 *
 * Ordem:
 * - Livro: capítulos 01 → 12 → epílogo → primeiro conto (amara).
 * - Contos: amara → oruku → beku → obaru → kemdi → temi → orike →
 *   demais contos publicados (temiku, kairo) → livro/01.
 * - Bíblia: manifesto → parte-00 … parte-08 → glossários → Mundo.
 * Os exports antigos acima continuam até a P8 (admin e leitor antigo usam).
 * ═══════════════════════════════════════════════════════════════════ */


/** Ordem de leitura dos contos; os demais vêm depois, na ordem de CONTOS_ITEMS. */
export const ORDEM_CONTOS = ["amara", "oruku", "beku", "obaru", "kemdi", "temi", "orike"] as const

const contosOrdenados = [
  ...ORDEM_CONTOS.map((slug) => CONTOS_ITEMS.find((c) => c.slug === slug)!),
  ...CONTOS_ITEMS.filter((c) => !(ORDEM_CONTOS as readonly string[]).includes(c.slug)),
]

const LIVRO: Obra[] = LIVRO_ITEMS.map((item, ordem) => ({
  slug: `livro/${item.slug}`,
  tipo: item.slug === "epilogo" ? "epilogo" : "capitulo",
  titulo: item.title,
  href: `/livro/${item.slug}`,
  caminho: item.slug === "epilogo" ? "livro/epilogo.md" : `livro/capitulo-${item.slug}.md`,
  personagem: null,
  cores: item.slug === "epilogo" ? CORES_OBRA.epilogo : CORES_OBRA.livro,
  ordem,
}))

const CONTOS: Obra[] = contosOrdenados.map((item, ordem) => ({
  slug: `contos/${item.slug}`,
  tipo: "conto",
  titulo: item.title,
  href: `/contos/${item.slug}`,
  caminho: `contos/conto-${item.slug}.md`,
  personagem: isCharacterSlug(item.slug) ? item.slug : null,
  cores: isCharacterSlug(item.slug) ? CORES_PERSONAGEM[item.slug].capa : CORES_OBRA.mundo,
  ordem,
}))

const BIBLIA: Obra[] = BIBLIA_ITEMS.map((item, ordem) => ({
  slug: `biblia/${item.slug}`,
  tipo: "biblia",
  titulo: item.title,
  href: `/biblia/${item.slug}`,
  caminho: `biblia/${item.slug}.md`,
  personagem: null,
  cores: CORES_OBRA.biblia,
  ordem,
}))

export const MUNDO: Obra = {
  slug: "mundo",
  tipo: "mundo",
  titulo: "Mundo",
  href: "/mundo",
  caminho: null,
  personagem: null,
  cores: CORES_OBRA.mundo,
  ordem: 0,
}

/** Catálogo completo, por seção, já na ordem canônica. */
export const CATALOGO = {
  livro: LIVRO,
  contos: CONTOS,
  biblia: BIBLIA,
} as const

const TODAS: Obra[] = [...LIVRO, ...CONTOS, ...BIBLIA, MUNDO]
const POR_SLUG = new Map(TODAS.map((o) => [o.slug, o]))
const POR_HREF = new Map(TODAS.map((o) => [o.href, o]))

/** Obra pelo slug do catálogo ("contos/amara") ou pela rota ("/contos/amara"). */
export function obraPorSlug(slugOuHref: string): Obra | null {
  return POR_SLUG.get(slugOuHref) ?? POR_HREF.get(slugOuHref) ?? null
}

/** Sequência de leitura de uma seção, cada item seguido do próximo. */
function sequencia(slug: string): Obra[] {
  if (slug.startsWith("livro/")) return [...LIVRO, ...CONTOS.slice(0, 1)]
  if (slug.startsWith("contos/")) return [...CONTOS, LIVRO[0]]
  if (slug.startsWith("biblia/")) return [...BIBLIA, MUNDO]
  return []
}

/**
 * Próxima obra na ordem canônica (LEI-03).
 * @param slug chave do catálogo ("livro/12") ou rota ("/livro/12").
 * @param publicados conjunto de slugs do catálogo no ar; quando informado,
 *   obras fora dele são puladas. Mundo e livro/01 contam sempre como no ar.
 * @returns a próxima obra, ou null quando não há (Mundo, slug desconhecido).
 */
export function proximoDe(slug: string, publicados?: ReadonlySet<string>): Obra | null {
  const atual = obraPorSlug(slug)
  if (!atual) return null
  const seq = sequencia(atual.slug)
  const i = seq.findIndex((o) => o.slug === atual.slug)
  if (i < 0) return null
  for (let j = i + 1; j < seq.length; j++) {
    const candidata = seq[j]
    const sempre = candidata.slug === MUNDO.slug || candidata.slug === LIVRO[0].slug
    if (!publicados || sempre || publicados.has(candidata.slug)) return candidata
  }
  return null
}

/**
 * Tabela de verdade "slug → href do próximo" com tudo publicado.
 * Usada pelos testes de LEI-03 (tests/e2e/leitura e orcamento).
 */
export const TABELA_PROXIMO: Readonly<Record<string, string>> = Object.fromEntries(
  TODAS.filter((o) => o.tipo !== "mundo").map((o) => [o.slug, proximoDe(o.slug)?.href ?? ""])
)
