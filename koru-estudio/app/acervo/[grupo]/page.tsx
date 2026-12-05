import { notFound } from "next/navigation"

import { Markdown } from "@/components/studio/markdown"
import { Shell } from "@/components/studio/shell"
import { listAcervo, readAcervo } from "@/lib/koru"

export const dynamic = "force-dynamic"

export default async function Page({ params }: { params: Promise<{ grupo: string }> }) {
  const { grupo } = await params
  const info = listAcervo().find((g) => g.slug === grupo)
  const doc = info && readAcervo(grupo)
  if (!info || !doc) notFound()
  return (
    <Shell
      title={info.titulo}
      description={`${info.entradas} entradas neste grupo do acervo. Os links abrem em nova aba.`}
      breadcrumb={`Acervo / ${info.titulo}`}
    >
      <article className="rounded-(--dashboard-kpi-radius) bg-surface p-5 md:p-8">
        <Markdown>{doc.content.replace(/^#\s+.+\r?\n/, "")}</Markdown>
      </article>
    </Shell>
  )
}
