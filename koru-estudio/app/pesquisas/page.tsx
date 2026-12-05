import Link from "next/link"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Shell } from "@/components/studio/shell"
import { listPesquisas, type Pesquisa } from "@/lib/koru"

export const dynamic = "force-dynamic"

const data = (iso: string) => new Date(iso).toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit", year: "numeric" })

function Card({ p, destaque }: { p: Pesquisa; destaque?: boolean }) {
  return (
    <article className={`flex flex-col gap-3 rounded-(--dashboard-kpi-radius) bg-surface p-5 ${destaque ? "md:p-6" : ""}`}>
      <div className="flex flex-wrap gap-1.5">
        {destaque && <Badge variant="info">Relatório final</Badge>}
        {p.tipo === "metodologia" && <Badge variant="info">Método de produção</Badge>}
        {p.tema && <Badge>{p.tema}</Badge>}
      </div>
      <h3 className={`font-display text-foreground text-balance ${destaque ? "text-heading-sm" : "text-lead"}`}>{p.titulo}</h3>
      {p.resumo && <p className="line-clamp-3 text-ui leading-relaxed text-muted-foreground text-pretty">{p.resumo}</p>}
      <p className="text-caption text-muted-foreground">Modificado em {data(p.mtime)}</p>
      <div className="mt-auto pt-1">
        <Button asChild variant={destaque ? "primary" : "secondary"} size="sm">
          <Link href={p.href}>Ler</Link>
        </Button>
      </div>
    </article>
  )
}

export default function Page() {
  const todas = listPesquisas()
  const grupos: [string, string, Pesquisa[]][] = [
    ["Metodologias de produção dos estúdios", "metodologia", todas.filter((p) => p.tipo === "metodologia")],
    ["Relatórios finais", "relatorio", todas.filter((p) => p.tipo === "relatorio")],
    ["Notas por tema", "nota", todas.filter((p) => p.tipo === "nota")],
    ["Pesquisa narrativa e pontas soltas", "narrativa", todas.filter((p) => p.tipo === "narrativa")],
  ]
  return (
    <Shell title="Pesquisas" description={`${todas.length} documentos de pesquisa para ler direto no estúdio.`} breadcrumb="Pesquisas">
      {grupos.map(([titulo, tipo, itens]) =>
        itens.length ? (
          <section key={tipo} id={tipo} className="flex scroll-mt-20 flex-col gap-4" aria-label={titulo}>
            <h2 className="font-display text-lead text-foreground text-balance">{titulo}</h2>
            <div className={tipo === "relatorio" ? "grid grid-cols-1 gap-3 md:grid-cols-2" : "grid grid-cols-1 gap-3 md:grid-cols-2 min-[1200px]:grid-cols-3"}>
              {itens.map((p) => (
                <Card key={p.rel} p={p} destaque={tipo === "relatorio"} />
              ))}
            </div>
          </section>
        ) : null,
      )}
    </Shell>
  )
}
