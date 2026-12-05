import { notFound } from "next/navigation"

import { AcervoBrowser } from "@/components/studio/acervo-cards"
import { Markdown } from "@/components/studio/markdown"
import { Shell } from "@/components/studio/shell"
import { PASTA_NOMES, readAcervoCompleto } from "@/lib/koru"

export const dynamic = "force-dynamic"

export default async function Page({ params }: { params: Promise<{ grupo: string }> }) {
  const { grupo } = await params
  const g = readAcervoCompleto(grupo)
  if (!g) notFound()
  const gratis = g.itens.filter((i) => i.acessoTipo === "gratuito").length
  return (
    <Shell
      title={g.titulo}
      description={`${g.itens.length} entradas, ${gratis} gratuitas. Os links abrem em nova aba.`}
      breadcrumb={`Acervo / ${g.titulo}`}
    >
      <AcervoBrowser itens={g.itens} pastaNomes={PASTA_NOMES} />
      {[
        ["Por onde começar", g.porOndeComecar],
        ["Lacunas", g.lacunas],
      ].map(
        ([titulo, md]) =>
          md && (
            <section key={titulo} className="flex flex-col gap-4 rounded-(--dashboard-kpi-radius) bg-surface p-5 md:p-8" aria-label={titulo}>
              <h2 className="font-display text-lead text-foreground text-balance">{titulo}</h2>
              <Markdown>{md}</Markdown>
            </section>
          ),
      )}
    </Shell>
  )
}
