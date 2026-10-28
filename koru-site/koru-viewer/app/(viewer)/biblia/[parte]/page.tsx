import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { MDXRemote } from "next-mdx-remote/rsc"

import { readMarkdownFresh } from "@/lib/content"
import { CATALOGO, obraPorSlug } from "@/lib/navigation"
import { getPublicados } from "@/lib/data/catalog"
import { mdxOptions } from "@/lib/mdx-options"
import { glossaryRemark } from "@/lib/glossary-remark"
import { sanitizeForMdx, stripLeadingHeadings } from "@/lib/sanitize-md"
import { itensDoSumario } from "@/components/koru/content-utils"
import { FimDeTexto, LeituraShell, mdxComponents, type ItemSumario } from "@/components/leitura"
import { niveisSubidos, precisaSubirNiveis, subtitulosSemNivel } from "@/components/koru/mdx-components"
import { criarBibliaMdx } from "@/components/lore/biblia-mdx"

/*
 * Parte da bíblia (P3, MUN-03). Mesmo esqueleto da leitura (P2): sumário com
 * progresso, texto na primeira tela, "Próximo" de N para N+1 (a última leva
 * ao Mundo). Tom técnico: sem capa, tabelas em contêiner rotulado.
 */

interface Props {
  params: Promise<{ parte: string }>
}

/*
 * HEU-02: slug fora do catálogo responde 404 de verdade. Sem isto o
 * loading.tsx faz stream do shell (200) antes do notFound() da página.
 */
export const dynamicParams = false

export async function generateStaticParams() {
  return CATALOGO.biblia.map((o) => ({ parte: o.slug.replace(/^biblia[/]/, "") }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { parte } = await params
  const obra = obraPorSlug(`biblia/${parte}`)
  if (!obra) return {}
  const description = `${obra.titulo}. Bíblia do Mundo de Korú.`
  // og:image e og:image:alt vêm de ./opengraph-image.tsx (mesma peça de /og/og/biblia/<parte>)
  return { title: obra.titulo, description, openGraph: { title: `${obra.titulo} · Korú`, description } }
}

const plugins = mdxOptions.mdxOptions.remarkPlugins as unknown[]
const opcoesBiblia = {
  ...mdxOptions,
  mdxOptions: {
    ...mdxOptions.mdxOptions,
    // A P2 liga o glossário em mdx-options; aqui só entra se ainda não estiver.
    remarkPlugins: plugins.includes(glossaryRemark) ? plugins : [...plugins, glossaryRemark],
  },
} as typeof mdxOptions


export default async function BibliaPage({ params }: Props) {
  const { parte } = await params
  const obra = obraPorSlug(`biblia/${parte}`)
  if (!obra || obra.tipo !== "biblia" || !obra.caminho) notFound()

  const publicados = await getPublicados()
  if (!publicados.has(obra.slug)) notFound()

  const doc = await readMarkdownFresh(obra.caminho)
  if (doc.title === "Documento não encontrado") notFound()
  const conteudo = subtitulosSemNivel(sanitizeForMdx(stripLeadingHeadings(doc.content)))

  const sumario: ItemSumario[] = itensDoSumario(conteudo)
  const componentes = { ...mdxComponents, ...criarBibliaMdx() }

  return (
    <LeituraShell
      obra={obra}
      titulo={obra.titulo}
      subtitulo="Bíblia do Mundo"
      sumario={sumario}
      capa={false}
      fim={
        <FimDeTexto
          obra={obra}
          publicados={publicados}
          frase="Fim desta parte."
          voltar={{ href: "/mundo#biblia", rotulo: "Voltar ao índice" }}
        />
      }
    >
      <MDXRemote
        source={conteudo}
        components={precisaSubirNiveis(conteudo) ? { ...componentes, ...niveisSubidos } : componentes}
        options={opcoesBiblia}
      />
    </LeituraShell>
  )
}
