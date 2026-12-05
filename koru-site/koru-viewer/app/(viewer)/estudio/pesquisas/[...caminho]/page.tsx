import type { Metadata } from "next"
import { notFound } from "next/navigation"

import { BotaoLink } from "@/components/ui/botao-link"
import { EstudioShell, painel } from "@/components/estudio/estudio-shell"
import { formatarData } from "@/components/estudio/formato"
import { Markdown } from "@/components/estudio/markdown"
import { listPesquisas, readPesquisa } from "@/lib/estudio/koru"

export const dynamicParams = false

export function generateStaticParams() {
  return listPesquisas().map((p) => ({ caminho: p.rel.replace(/\.md$/i, "").split("/") }))
}

type Props = { params: Promise<{ caminho: string[] }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { caminho } = await params
  return { title: readPesquisa(caminho)?.pesquisa.titulo ?? "Pesquisa" }
}

export default async function Page({ params }: Props) {
  const { caminho } = await params
  const doc = readPesquisa(caminho)
  if (!doc) notFound()
  const { pesquisa } = doc
  const corpo = doc.content.replace(/^\s*#\s+.+\r?\n/, "")
  return (
    <EstudioShell
      title={pesquisa.titulo}
      description={`${pesquisa.rel} · modificado em ${formatarData(doc.mtime)}`}
      breadcrumb="Estúdio / Pesquisas"
      actions={
        <BotaoLink href={`/estudio/pesquisas#${pesquisa.tipo}`} variant="secundaria" size="compacto">
          Voltar às pesquisas
        </BotaoLink>
      }
    >
      <article className={`${painel} md:p-8`}>
        <Markdown>{corpo}</Markdown>
      </article>
    </EstudioShell>
  )
}
