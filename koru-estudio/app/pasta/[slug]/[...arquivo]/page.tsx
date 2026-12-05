import Link from "next/link"
import { notFound } from "next/navigation"

import { Markdown } from "@/components/studio/markdown"
import { Shell } from "@/components/studio/shell"
import { getPasta, readArquivo } from "@/lib/koru"

export const dynamic = "force-dynamic"

export default async function Page({ params }: { params: Promise<{ slug: string; arquivo: string[] }> }) {
  const { slug, arquivo } = await params
  const pasta = getPasta(slug)
  const doc = pasta && readArquivo(slug, arquivo)
  if (!pasta || !doc) notFound()
  const titulo = doc.content.match(/^#\s+(.+)$/m)?.[1] ?? doc.segmentos[doc.segmentos.length - 1]
  return (
    <Shell
      title={titulo}
      description={`${doc.rel}, modificado em ${new Date(doc.mtime).toLocaleDateString("pt-BR")}.`}
      breadcrumb={`Processo / ${pasta.numero} ${pasta.nome} / ${doc.rel}`}
      actions={<Link href={`/pasta/${slug}`} className="text-ui underline underline-offset-2">Voltar à pasta</Link>}
    >
      <article className="rounded-(--dashboard-kpi-radius) bg-surface p-5 md:p-8">
        <Markdown>{doc.content.replace(/^#\s+.+\r?\n/, "")}</Markdown>
      </article>
    </Shell>
  )
}
