import { notFound } from "next/navigation"

import { Markdown } from "@/components/studio/markdown"
import { Shell } from "@/components/studio/shell"
import { readPesquisa } from "@/lib/koru"

export const dynamic = "force-dynamic"

export default async function Page({ params }: { params: Promise<{ caminho: string[] }> }) {
  const { caminho } = await params
  const doc = readPesquisa(caminho)
  if (!doc) notFound()
  const { pesquisa } = doc
  return (
    <Shell
      title={pesquisa.titulo}
      description={`Modificado em ${new Date(pesquisa.mtime).toLocaleDateString("pt-BR")}.`}
      breadcrumb={`Pesquisas / ${pesquisa.titulo}`}
    >
      <article className="mx-auto w-full max-w-[84ch] rounded-(--dashboard-kpi-radius) bg-surface p-5 md:p-10">
        <Markdown>{doc.content.replace(/^#\s+.+\r?\n/, "")}</Markdown>
      </article>
    </Shell>
  )
}
