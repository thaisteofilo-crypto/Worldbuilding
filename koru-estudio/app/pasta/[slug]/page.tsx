import { notFound } from "next/navigation"

import { AcervoCard, gradeCards } from "@/components/studio/acervo-cards"
import { FichasVazio } from "@/components/studio/fichas-vazio"
import { Markdown } from "@/components/studio/markdown"
import { Shell } from "@/components/studio/shell"
import { ArquivosTable, FichasTable } from "@/components/studio/tables"
import { PASTA_NOMES, getPasta, listArquivos, listFichas, readArquivo, readReferenciasPasta } from "@/lib/koru"

export const dynamic = "force-dynamic"

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const pasta = getPasta(slug)
  if (!pasta) notFound()
  const fichas = listFichas(slug)
  const arquivos = listArquivos(slug).filter((a) => a.nome !== "README.md")
  const refs = readReferenciasPasta(slug)
  const readme = readArquivo(slug, ["README"])
  const row = (a: (typeof arquivos)[number]) => ({ href: a.href, titulo: a.titulo, nome: a.nome, pasta: a.pastaNome, mtime: a.mtime })
  return (
    <Shell
      title={`${pasta.numero} ${pasta.nome}`}
      description={`${pasta.arquivos} arquivos e ${pasta.fichas} fichas nesta pasta.`}
      breadcrumb={`Processo / ${pasta.numero} ${pasta.nome}`}
    >
      <section className="flex flex-col gap-4" aria-labelledby="fichas">
        <h2 id="fichas" className="text-ui font-bold">Fichas</h2>
        {fichas.length ? (
          <FichasTable
            caption={`Fichas da pasta ${pasta.numero}`}
            rows={fichas.map((f) => ({ ...row(f), id: f.id, titulo: f.titulo, status: f.status, publicar: f.publicar, atualizado: f.atualizado }))}
          />
        ) : (
          <FichasVazio />
        )}
      </section>
      {refs.length > 0 && (
        <section className="flex flex-col gap-4" aria-labelledby="refs">
          <h2 id="refs" className="text-ui font-bold">Referências do acervo</h2>
          <div className={gradeCards}>
            {refs.map((i, k) => (
              <AcervoCard key={`${i.titulo}-${k}`} item={i} pastaNomes={PASTA_NOMES} />
            ))}
          </div>
        </section>
      )}
      <section className="flex flex-col gap-4" aria-labelledby="arquivos">
        <h2 id="arquivos" className="text-ui font-bold">Arquivos</h2>
        <ArquivosTable rows={arquivos.map(row)} caption={`Arquivos da pasta ${pasta.numero}`} />
      </section>
      {readme && (
        <section className="flex flex-col gap-4 rounded-(--dashboard-kpi-radius) bg-surface p-5 md:p-8" aria-label="README da pasta">
          <Markdown>{readme.content}</Markdown>
        </section>
      )}
    </Shell>
  )
}
