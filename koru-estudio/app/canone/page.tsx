import { Empty, EmptyDescription, EmptyHeader, EmptyTitle } from "@/components/ui/empty"
import { Markdown } from "@/components/studio/markdown"
import { Shell } from "@/components/studio/shell"
import { FichasTable } from "@/components/studio/tables"
import { listCanone, readMarkdown } from "@/lib/koru"

export const dynamic = "force-dynamic"

export default function Page() {
  const canone = listCanone()
  const registro = readMarkdown("20-canone-e-decisoes", "registro-de-canone.md")
  return (
    <Shell title="Cânone" description="Fichas com status cânone aprovado e o registro de continuidade." breadcrumb="Decisões / Cânone">
      <section className="flex flex-col gap-4" aria-labelledby="aprovadas">
        <h2 id="aprovadas" className="text-ui font-bold">Fichas aprovadas</h2>
        {canone.length ? (
          <FichasTable
            caption="Fichas com status cânone aprovado"
            rows={canone.map((f) => ({ href: f.href, titulo: f.titulo, nome: f.nome, pasta: f.pastaNome, mtime: f.mtime, id: f.id, status: f.status, publicar: f.publicar, atualizado: f.atualizado }))}
          />
        ) : (
          <Empty className="rounded-(--dashboard-kpi-radius) bg-surface">
            <EmptyHeader>
              <EmptyTitle>Nenhuma ficha aprovada ainda</EmptyTitle>
              <EmptyDescription>Só a autora aprova. Quando uma ficha virar cânone aprovado, ela aparece aqui.</EmptyDescription>
            </EmptyHeader>
          </Empty>
        )}
      </section>
      {registro && (
        <section className="flex flex-col gap-4 rounded-(--dashboard-kpi-radius) bg-surface p-5 md:p-8" aria-label="Registro de cânone">
          <Markdown>{registro.content}</Markdown>
        </section>
      )}
    </Shell>
  )
}
