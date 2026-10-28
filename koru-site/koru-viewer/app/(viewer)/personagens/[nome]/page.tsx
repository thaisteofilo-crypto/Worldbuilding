import type { Metadata } from "next"
import { notFound } from "next/navigation"

import { contoSlugs } from "@/lib/content"
import { getSiteContent } from "@/lib/site-content"
import { getPublishConfig, isPublic } from "@/lib/document-publish"
import { characterOrder, isCharacterSlug } from "@/lib/characters"
import { getImagem } from "@/lib/data/images"
import { getPublicados } from "@/lib/data/catalog"
import { FICHAS } from "@/components/lore/fichas"
import { Ficha } from "@/components/lore/ficha"

/*
 * Ficha de personagem (P3, MUN-01, MUN-02). O essencial primeiro; o resto em
 * <details>. Texto da ficha em components/lore/fichas.ts (fiel à bíblia).
 */

/** Só caminhos de leitura internos: /contos/x, /livro/x, /biblia/x. */
function caminhoDeLeitura(de: string | string[] | undefined): string | null {
  const v = Array.isArray(de) ? de[0] : de
  return v && /^\/(contos|livro|biblia)\/[a-z0-9-]+$/.test(v) ? v : null
}

interface Props {
  params: Promise<{ nome: string }>
  searchParams?: Promise<Record<string, string | string[] | undefined>>
}

/*
 * HEU-02: slug fora do catálogo responde 404 de verdade. Sem isto o
 * loading.tsx faz stream do shell (200) antes do notFound() da página.
 */
export const dynamicParams = false

export async function generateStaticParams() {
  return characterOrder.map((nome) => ({ nome }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { nome } = await params
  if (!isCharacterSlug(nome)) return {}
  const ficha = FICHAS[nome]
  return { title: ficha.nome, description: ficha.frase }
}

export default async function PersonagemPage({ params, searchParams }: Props) {
  const { nome } = await params
  const de = caminhoDeLeitura((await searchParams)?.de)
  if (!isCharacterSlug(nome)) notFound()

  const siteContent = await getSiteContent()
  if (!isPublic(getPublishConfig(siteContent, `personagens/${nome}`))) notFound()

  const ficha = FICHAS[nome]
  const [publicados, imagem] = await Promise.all([
    getPublicados(),
    ficha.semImagem ? Promise.resolve(null) : getImagem(nome, "personagem"),
  ])
  const temConto = publicados.has(`contos/${nome}`) && contoSlugs().some((c) => c.personagem === nome)

  return <Ficha ficha={ficha} imagem={imagem} temConto={temConto} de={de} />
}
