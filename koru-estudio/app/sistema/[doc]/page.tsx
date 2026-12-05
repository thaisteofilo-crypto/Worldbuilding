import { notFound } from "next/navigation"

import { Markdown } from "@/components/studio/markdown"
import { Shell } from "@/components/studio/shell"
import { readSistema } from "@/lib/koru"

export const dynamic = "force-dynamic"

export default async function Page({ params }: { params: Promise<{ doc: string }> }) {
  const { doc } = await params
  const d = readSistema(doc)
  if (!d) notFound()
  const titulo = d.content.match(/^#\s+(.+)$/m)?.[1] ?? "Sistema"
  return (
    <Shell title={titulo} description="Documento do sistema, somente leitura." breadcrumb={`Sistema / ${titulo}`}>
      <article className="rounded-(--dashboard-kpi-radius) bg-surface p-5 md:p-8">
        <Markdown>{d.content.replace(/^#\s+.+\r?\n/, "")}</Markdown>
      </article>
    </Shell>
  )
}
