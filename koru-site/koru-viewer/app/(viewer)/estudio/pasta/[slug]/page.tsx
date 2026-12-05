import type { Metadata } from "next"
import { notFound } from "next/navigation"

import { AcervoCard, gradeCards } from "@/components/estudio/acervo-cards"
import { EstudioShell, painel } from "@/components/estudio/estudio-shell"
import { Markdown } from "@/components/estudio/markdown"
import { ArquivosTable, FichasTable } from "@/components/estudio/tabelas"
import { getPasta, listArquivos, listFichas, listPastas, PASTA_NOMES, readMarkdown, readReferenciasPasta } from "@/lib/estudio/koru"

export const dynamicParams = false

export function generateStaticParams() {
  return listPastas().map((p) => ({ slug: p.slug }))
}

type Props = { params: Promise<{ slug: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const p = getPasta(slug)
  return { title: p ? `${p.numero} ${p.nome}` : "Pasta" }
}

export default async function Page({ params }: Props) {
  const { slug } = await params
  const pasta = getPasta(slug)
  if (!pasta) notFound()
  const fichas = listFichas(slug)
  const arquivos = listArquivos(slug)
  const referencias = readReferenciasPasta(slug)
  const readme = readMarkdown(slug, "README.md")
  return (
    <EstudioShell
      title={`${pasta.numero} ${pasta.nome}`}
      description={`${pasta.arquivos} arquivos .md, ${fichas.length} fichas.`}
      breadcrumb={`Estúdio / Processo / ${pasta.numero}`}
    >
      <section className="flex flex-col gap-4" aria-labelledby="fichas">
        <h2 id="fichas" className="text-ui font-bold text-ink">
          Fichas
        </h2>
        {fichas.length ? (
          <FichasTable
            caption={`Fichas da pasta ${pasta.numero}`}
            rows={fichas.map((f) => ({ href: f.href, titulo: f.titulo, nome: f.nome, pasta: f.pastaNome, mtime: f.mtime, id: f.id, status: f.status, publicar: f.publicar, atualizado: f.atualizado }))}
          />
        ) : (
          <div className={`${painel} flex flex-col gap-1`}>
            <p className="text-ui font-medium text-ink">Nenhuma ficha nesta pasta ainda</p>
            <p className="text-ui text-pretty text-ink-muted">As fichas ficam em fichas/ dentro da pasta, uma por elemento do mundo.</p>
          </div>
        )}
      </section>

      {referencias.length > 0 && (
        <section className="flex flex-col gap-4" aria-labelledby="referencias">
          <h2 id="referencias" className="text-ui font-bold text-ink">
            Referências do acervo
          </h2>
          <div className={gradeCards}>
            {referencias.map((i, k) => (
              <AcervoCard key={`${i.titulo}-${k}`} item={i} pastaNomes={PASTA_NOMES} />
            ))}
          </div>
        </section>
      )}

      {arquivos.length > 0 && (
        <section className="flex flex-col gap-4" aria-labelledby="arquivos">
          <h2 id="arquivos" className="text-ui font-bold text-ink">
            Arquivos
          </h2>
          <ArquivosTable caption={`Arquivos da pasta ${pasta.numero}`} rows={arquivos.map((a) => ({ href: a.href, titulo: a.titulo, nome: a.nome, pasta: a.pastaNome, mtime: a.mtime }))} />
        </section>
      )}

      {readme && (
        <section className={`${painel} md:p-8`} aria-label="README da pasta">
          <Markdown>{readme.content}</Markdown>
        </section>
      )}
    </EstudioShell>
  )
}
