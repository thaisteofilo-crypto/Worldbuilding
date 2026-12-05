import type { Metadata } from "next"

import { EstudioShell, painel } from "@/components/estudio/estudio-shell"
import { Markdown } from "@/components/estudio/markdown"
import { FichasTable } from "@/components/estudio/tabelas"
import { listCanone, readMarkdown } from "@/lib/estudio/koru"

export const metadata: Metadata = { title: "Cânone" }

export default function Page() {
  const canone = listCanone()
  const registro = readMarkdown("20-canone-e-decisoes", "registro-de-canone.md")
  return (
    <EstudioShell title="Cânone" description="Fichas com status cânone aprovado e o registro de continuidade." breadcrumb="Estúdio / Decisões / Cânone">
      <section className="flex flex-col gap-4" aria-labelledby="aprovadas">
        <h2 id="aprovadas" className="text-ui font-bold text-ink">
          Fichas aprovadas
        </h2>
        {canone.length ? (
          <FichasTable
            caption="Fichas com status cânone aprovado"
            rows={canone.map((f) => ({ href: f.href, titulo: f.titulo, nome: f.nome, pasta: f.pastaNome, mtime: f.mtime, id: f.id, status: f.status, publicar: f.publicar, atualizado: f.atualizado }))}
          />
        ) : (
          <div className={`${painel} flex flex-col gap-1`}>
            <p className="text-ui font-medium text-ink">Nenhuma ficha aprovada ainda</p>
            <p className="text-ui text-pretty text-ink-muted">Só a autora aprova. Quando uma ficha virar cânone aprovado, ela aparece aqui.</p>
          </div>
        )}
      </section>
      {registro && (
        <section className={`${painel} md:p-8`} aria-label="Registro de cânone">
          <Markdown>{registro.content}</Markdown>
        </section>
      )}
    </EstudioShell>
  )
}
