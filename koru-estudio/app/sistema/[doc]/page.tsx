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
      {doc === "passo-a-passo" && (
        <section id="regras" className="flex scroll-mt-20 flex-col gap-3" aria-label="Sistema de regras do mundo">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="font-display text-lead text-foreground text-balance">Sistema de regras do mundo, antes e depois</h2>
            <a href="/regras-de-koru.html" target="_blank" rel="noreferrer" className="text-caption text-muted-foreground underline underline-offset-4">
              Abrir em tela cheia
            </a>
          </div>
          <iframe src="/regras-de-koru.html" title="Sistema de regras de Korú" className="h-[80vh] w-full rounded-(--dashboard-kpi-radius) border-0 bg-surface" />
        </section>
      )}
      <article className="rounded-(--dashboard-kpi-radius) bg-surface p-5 md:p-8">
        <Markdown>{d.content.replace(/^#\s+.+\r?\n/, "")}</Markdown>
      </article>
    </Shell>
  )
}
