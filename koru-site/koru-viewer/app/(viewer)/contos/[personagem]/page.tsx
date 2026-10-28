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
import { FimDeTexto, LeituraShell, mdxComponents } from "@/components/leitura"
import { NesteConto } from "@/components/lore/neste-conto"

/*
 * Conto (P2): página de leitura switch-lit. O texto começa na primeira
 * tela, o sumário traz as seções, o fim leva ao próximo conto da ordem
 * amara → oruku → beku → obaru → kemdi → temi → orike → demais → livro.
 * Todo conto publicado abre sem conta (LEI-01).
 */

interface Props {
  params: Promise<{ personagem: string }>
}

const NOMES = Object.fromEntries(
  Object.entries(CORES_PERSONAGEM).map(([slug, c]) => [slug, c.rotulo])
) as Record<CharacterSlug, string>

async function carregar(personagem: string) {
  const obra = await getObra(`contos/${personagem}`)
  if (!obra || obra.tipo !== "conto" || obra.estado !== "no_ar" || !obra.caminho) return null
  return obra
}

function nomeDoConto(titulo: string): string {
  return titulo.split(" · ")[0] ?? titulo
}

/*
 * HEU-02: slug fora do catálogo responde 404 de verdade. Sem isto o
 * loading.tsx faz stream do shell (200) antes do notFound() da página.
 */
export const dynamicParams = false

export async function generateStaticParams() {
  return CATALOGO.contos.map((o) => ({ personagem: o.slug.replace(/^contos[/]/, "") }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { personagem } = await params
  const obra = await carregar(personagem)
  if (!obra) return {}
  return {
    title: obra.titulo,
    description: `${obra.titulo}. Um conto do mundo de Korú.`,
  }
}

export default async function ContoPage({ params }: Props) {
  const { personagem } = await params
  const obra = await carregar(personagem)
  if (!obra || !obra.caminho) notFound()

  const doc = await readMarkdownFresh(obra.caminho)
  if (doc.title === "Documento não encontrado" || doc.title === "Acesso negado") notFound()

  const { corpo, epigrafe } = prepararTexto(doc.content)
  const publicados = await getPublicados()
  const citados = personagensCitados(corpo, NOMES)

  return (
    <LeituraShell
      obra={obra}
      titulo={nomeDoConto(obra.titulo)}
      subtitulo={epigrafe ?? undefined}
      sumario={itensDoSumario(corpo)}
      extras={citados.length > 0 ? <NesteConto personagens={citados} /> : undefined}
      fim={<FimDeTexto obra={obra} publicados={publicados} />}
    >
      <MDXRemote source={sanitizeForMdx(corpo)} components={mdxComponents} options={mdxOptions} />
    </LeituraShell>
  )
}
