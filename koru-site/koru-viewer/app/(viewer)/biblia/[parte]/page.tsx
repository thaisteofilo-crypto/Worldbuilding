import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { MDXRemote } from "next-mdx-remote/rsc"

import { readMarkdownFresh } from "@/lib/content"
import { CATALOGO, obraPorSlug } from "@/lib/navigation"
import { getPublicados } from "@/lib/data/catalog"
import { mdxOptions } from "@/lib/mdx-options"
import { glossaryRemark } from "@/lib/glossary-remark"
import { sanitizeForMdx, stripLeadingHeadings } from "@/lib/sanitize-md"
import { itensDoSumario, normalizarPartes } from "@/components/koru/content-utils"
import { lerLinksCanais } from "@/lib/social/canais"
import { FimDeTexto, LeituraShell, type ItemSumario } from "@/components/leitura"
import { criarMdx, niveisSubidos, precisaSubirNiveis, subtitulosSemNivel } from "@/components/koru/mdx-components"
// UX-01: quem abriu uma parte da bíblia já leu o Mundo; a dica "Comece pelo
// Mundo" some do livro e dos contos (mesma chave de /mundo).
import { MarcarMundoVisto } from "@/components/mundo/marcar-mundo-visto"

/*
 * Parte da bíblia (P3, MUN-03; R6 TIP-05). A MESMA página de leitura do
 * livro e dos contos (LeituraShell, criarMdx, FimDeTexto): rótulo + título,
 * sem subtítulo repetido; "Próximo" de N para N+1 e, ao fim da Bíblia, os
 * contos (FLX-01).
 */

interface Props {
  params: Promise<{ parte: string }>
}

/*
 * HEU-02: slug fora do catálogo responde 404 de verdade.
 * A11Y-10: esta rota não tem loading.tsx (nem acima dela). Sem limite de
 * Suspense, o SSR entrega o texto no shell, dentro do <main> e antes do
 * rodapé, e a leitura sem JS segue a ordem certa.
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
  const conteudo = normalizarPartes(subtitulosSemNivel(sanitizeForMdx(stripLeadingHeadings(doc.content))))
  // FLX-02: o convite do fim usa o endereço do admin (ou da variável de ambiente).
  const { substack } = await lerLinksCanais()

  const sumario: ItemSumario[] = itensDoSumario(conteudo)
  const componentes = criarMdx()

  return (
    <LeituraShell
      obra={obra}
      titulo={obra.titulo}
      sumario={sumario}
      fim={
        <FimDeTexto
          obra={obra}
          publicados={publicados}
          voltar={{ href: "/mundo#biblia", rotulo: "Ver todas as partes da Bíblia" }}
          substack={substack}
        />
      }
    >
      <MarcarMundoVisto />
      <MDXRemote
        source={conteudo}
        components={precisaSubirNiveis(conteudo) ? { ...componentes, ...niveisSubidos } : componentes}
        options={opcoesBiblia}
      />
    </LeituraShell>
  )
}
