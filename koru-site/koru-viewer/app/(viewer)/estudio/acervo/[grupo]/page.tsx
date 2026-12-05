import type { Metadata } from "next"
import { notFound } from "next/navigation"

import { AcervoBrowser } from "@/components/estudio/acervo-cards"
import { EstudioShell, painel } from "@/components/estudio/estudio-shell"
import { Markdown } from "@/components/estudio/markdown"
import { listAcervo, PASTA_NOMES, readAcervoCompleto } from "@/lib/estudio/koru"

export const dynamicParams = false

export function generateStaticParams() {
  return listAcervo().map((g) => ({ grupo: g.slug }))
}

export async function generateMetadata({ params }: { params: Promise<{ grupo: string }> }): Promise<Metadata> {
  const { grupo } = await params
  return { title: readAcervoCompleto(grupo)?.titulo ?? "Acervo" }
}

export default async function Page({ params }: { params: Promise<{ grupo: string }> }) {
  const { grupo } = await params
  const g = readAcervoCompleto(grupo)
  if (!g) notFound()
  const gratis = g.itens.filter((i) => i.acessoTipo === "gratuito").length
  return (
    <EstudioShell title={g.titulo} description={`${g.itens.length} entradas, ${gratis} gratuitas. Os links abrem em nova aba.`} breadcrumb={`Estúdio / Acervo / ${g.titulo}`}>
      <AcervoBrowser itens={g.itens} pastaNomes={PASTA_NOMES} />
      {(
        [
          ["Por onde começar", g.porOndeComecar],
          ["Lacunas", g.lacunas],
        ] as const
      ).map(
        ([titulo, md]) =>
          md && (
            <section key={titulo} className={`${painel} flex flex-col gap-4 md:p-8`} aria-label={titulo}>
              <h2 className="font-display text-leitura-sub font-light text-balance text-ink">{titulo}</h2>
              <Markdown>{md}</Markdown>
            </section>
          )
      )}
    </EstudioShell>
  )
}
