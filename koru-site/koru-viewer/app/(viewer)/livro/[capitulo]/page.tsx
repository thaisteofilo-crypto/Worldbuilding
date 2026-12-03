import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { MDXRemote } from "next-mdx-remote/rsc"

import { readMarkdownFresh } from "@/lib/content"
import { CATALOGO } from "@/lib/navigation"
import { getObra, getPublicados } from "@/lib/data/catalog"
import { mdxOptions } from "@/lib/mdx-options"
import { sanitizeForMdx } from "@/lib/sanitize-md"
import { CORES_PERSONAGEM, type CharacterSlug } from "@/lib/characters"
import { itensDoSumario, personagensCitados, prepararTexto } from "@/components/koru/content-utils"
import { rotuloDaObra } from "@/components/leitura/rotulo-capitulo"
import { FimDeTexto, LeituraShell } from "@/components/leitura"
import { criarMdx } from "@/components/koru/mdx-components"
import { lerLinksCanais } from "@/lib/social/canais"
import { NesteConto } from "@/components/lore/neste-conto"

/** MUN-01: personagens citados no capítulo, a 1 toque da ficha no painel. */
const NOMES = Object.fromEntries(
  Object.entries(CORES_PERSONAGEM).map(([slug, c]) => [slug, c.rotulo])
) as Record<CharacterSlug, string>

/*
 * Capítulo do livro (P2): página de leitura switch-lit. O sumário lista os
 * capítulos (1 toque até o capítulo N) e o fim leva ao seguinte; o epílogo
 * leva aos contos. O arquivo do epílogo não é tocado: o bloco "Próximo"
 * vem do layout.
 */

interface Props {
  params: Promise<{ capitulo: string }>
}

async function carregar(capitulo: string) {
  const obra = await getObra(`livro/${capitulo}`)
  if (!obra || (obra.tipo !== "capitulo" && obra.tipo !== "epilogo")) return null
  if (obra.estado !== "no_ar" || !obra.caminho) return null
  return obra
}

/*
 * HEU-02: slug fora do catálogo responde 404 de verdade.
 * A11Y-10: sem loading.tsx nesta rota (nem acima): sem limite de Suspense,
 * o SSR entrega o texto dentro do <main> e antes do rodapé (leitura sem JS).
 */
export const dynamicParams = false

export async function generateStaticParams() {
  return CATALOGO.livro.map((o) => ({ capitulo: o.slug.replace(/^livro\//, "") }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { capitulo } = await params
  const obra = await carregar(capitulo)
  if (!obra) return {}
  const titulo = obra.tipo === "epilogo" ? "Epílogo" : `${obra.titulo}, ${rotuloDaObra(obra).toLowerCase()}`
  const description = `${obra.titulo}. A história de Temiku, no mundo de Korú.`
  // og:image e og:image:alt vêm de ./opengraph-image.tsx (mesma peça de /og/og/livro/<n>)
  return { title: titulo, description, openGraph: { title: `${titulo} · Korú`, description } }
}

export default async function CapituloPage({ params }: Props) {
  const { capitulo } = await params
  const obra = await carregar(capitulo)
  if (!obra || !obra.caminho) notFound()

  const doc = await readMarkdownFresh(obra.caminho)
  if (doc.title === "Documento não encontrado" || doc.title === "Acesso negado") notFound()

  const { corpo, epigrafe } = prepararTexto(doc.content)
  // FLX-02: o convite do fim usa o endereço do admin (ou da variável de ambiente).
  const [publicados, { substack }] = await Promise.all([getPublicados(), lerLinksCanais()])
  const citados = personagensCitados(corpo, NOMES)

  return (
    <LeituraShell
      obra={obra}
      titulo={obra.titulo}
      lede={epigrafe}
      sumario={itensDoSumario(corpo)}
      extras={citados.length > 0 ? <NesteConto personagens={citados} titulo="Neste capítulo" origem={obra.href} /> : undefined}
      fim={<FimDeTexto obra={obra} publicados={publicados} substack={substack} />}
    >
      <MDXRemote source={sanitizeForMdx(corpo)} components={criarMdx()} options={mdxOptions} />
    </LeituraShell>
  )
}
