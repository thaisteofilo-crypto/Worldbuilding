import type { Metadata } from "next"

import { Badge } from "@/components/ui/badge"
import { BotaoLink } from "@/components/ui/botao-link"
import { EstudioShell } from "@/components/estudio/estudio-shell"
import { formatarDia } from "@/components/estudio/formato"
import { listPesquisas, type Pesquisa } from "@/lib/estudio/koru"

export const metadata: Metadata = { title: "Pesquisas" }

function Card({ p, destaque }: { p: Pesquisa; destaque?: boolean }) {
  return (
    <article className={`flex flex-col gap-3 rounded-md bg-mist-100 p-5 ${destaque ? "md:p-6" : ""}`}>
      <div className="flex flex-wrap gap-1.5">
        {destaque && <Badge variant="info">Relatório final</Badge>}
        {p.tipo === "metodologia" && <Badge variant="info">Método de produção</Badge>}
        {p.tema && <Badge>{p.tema}</Badge>}
      </div>
      <h3 className="font-display text-leitura-sub font-light text-balance text-ink">{p.titulo}</h3>
      {p.resumo && <p className="line-clamp-3 text-ui text-pretty text-ink-muted">{p.resumo}</p>}
      <p className="text-caption text-ink-muted">Modificado em {formatarDia(p.mtime)}</p>
      <div className="mt-auto pt-1">
        <BotaoLink href={p.href} variant={destaque ? "primaria" : "secundaria"} size="compacto">
          Ler
        </BotaoLink>
      </div>
    </article>
  )
}

export default function Page() {
  const todas = listPesquisas()
  const grupos: [string, Pesquisa["tipo"], Pesquisa[]][] = [
    ["Metodologias de produção dos estúdios", "metodologia", todas.filter((p) => p.tipo === "metodologia")],
    ["Relatórios finais", "relatorio", todas.filter((p) => p.tipo === "relatorio")],
    ["Notas por tema", "nota", todas.filter((p) => p.tipo === "nota")],
    ["Pesquisa narrativa e pontas soltas", "narrativa", todas.filter((p) => p.tipo === "narrativa")],
  ]
  return (
    <EstudioShell title="Pesquisas" description={`${todas.length} documentos de pesquisa para ler direto no estúdio.`} breadcrumb="Estúdio / Pesquisas">
      {grupos.map(([titulo, tipo, itens]) =>
        itens.length ? (
          <section key={tipo} id={tipo} className="flex scroll-mt-[calc(var(--header-h)+1.5rem)] flex-col gap-4" aria-label={titulo}>
            <h2 className="font-display text-leitura-sub font-light text-balance text-ink">{titulo}</h2>
            <div className={tipo === "relatorio" ? "grid grid-cols-1 gap-3 md:grid-cols-2" : "grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3"}>
              {itens.map((p) => (
                <Card key={p.rel} p={p} destaque={tipo === "relatorio"} />
              ))}
            </div>
          </section>
        ) : null
      )}
    </EstudioShell>
  )
}
