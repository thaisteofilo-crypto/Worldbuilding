import type { Metadata } from "next"
import { notFound } from "next/navigation"

import { BotaoLink } from "@/components/ui/botao-link"
import { EstudioShell, painel } from "@/components/estudio/estudio-shell"
import { formatarData } from "@/components/estudio/formato"
import { Markdown } from "@/components/estudio/markdown"
import { getPasta, listArquivos, listPastas, readArquivo } from "@/lib/estudio/koru"

export const dynamicParams = false

export function generateStaticParams() {
  return listPastas().flatMap((p) => listArquivos(p.slug, { incluirFichas: true }).map((a) => ({ slug: p.slug, arquivo: a.segmentos })))
}

type Props = { params: Promise<{ slug: string; arquivo: string[] }> }

const titulo = (content: string, fallback: string) => content.match(/^#\s+(.+)$/m)?.[1].trim() ?? fallback

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug, arquivo } = await params
  const doc = readArquivo(slug, arquivo)
  return { title: doc ? titulo(doc.content, doc.rel) : "Arquivo" }
}

export default async function Page({ params }: Props) {
  const { slug, arquivo } = await params
  const pasta = getPasta(slug)
  const doc = readArquivo(slug, arquivo)
  if (!pasta || !doc) notFound()
  const corpo = doc.content.replace(/^\s*#\s+.+\r?\n/, "")
  return (
    <EstudioShell
      title={titulo(doc.content, doc.rel)}
      description={`${doc.rel} · modificado em ${formatarData(doc.mtime)}`}
      breadcrumb={`Estúdio / ${pasta.numero} ${pasta.nome}`}
      actions={
        <BotaoLink href={`/estudio/pasta/${slug}`} variant="secundaria" size="compacto">
          Voltar à pasta
        </BotaoLink>
      }
    >
      <article className={`${painel} md:p-8`}>
        <Markdown>{corpo}</Markdown>
      </article>
    </EstudioShell>
  )
}
