import Link from "next/link"

import { Badge } from "@/components/ui/badge"
import { STATUS_LABEL_CLIENT } from "./status"
import { ArquivosTable, type ArquivoRow } from "./tabelas"
import { formatarData } from "./formato"

/*
 * Visão geral do estúdio: indicadores, arquivos por pasta (barras em CSS,
 * sem biblioteca de gráfico), modificados há pouco e a tabela de recentes.
 * Blocos em areia (mist-100), cantos de 12px, separados por espaço.
 */

export interface Kpi {
  id: string
  label: string
  value: number
}

export function Painel({
  kpis,
  porPasta,
  status,
  recentes,
}: {
  kpis: Kpi[]
  porPasta: { pasta: string; nome: string; arquivos: number }[]
  status: { status: string; total: number }[]
  recentes: ArquivoRow[]
}) {
  const max = Math.max(1, ...porPasta.map((p) => p.arquivos))
  return (
    <div className="flex flex-col gap-6">
      <ul className="flex flex-wrap gap-2" aria-label="Fichas por status">
        {status.map((s) => (
          <li key={s.status}>
            <Badge variant={s.status === "canone-aprovado" ? "primary" : "default"}>
              {STATUS_LABEL_CLIENT[s.status]}: {s.total}
            </Badge>
          </li>
        ))}
      </ul>

      <dl className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {kpis.map((k) => (
          <div key={k.id} className="flex min-w-0 flex-col gap-2 rounded-md bg-mist-100 p-5">
            <dt className="text-ui text-ink-muted">{k.label}</dt>
            <dd className="font-display text-leitura-secao font-light text-ink tabular-nums">{k.value.toLocaleString("pt-BR")}</dd>
          </div>
        ))}
      </dl>

      <div className="grid grid-cols-1 gap-3 xl:grid-cols-3">
        <section aria-labelledby="estudio-grafico" className="flex min-w-0 flex-col gap-4 rounded-md bg-mist-100 p-5 xl:col-span-2">
          <div className="flex flex-col gap-1">
            <h2 id="estudio-grafico" className="text-ui font-bold text-ink">
              Arquivos por pasta
            </h2>
            <p className="text-caption text-ink-muted">Arquivos .md em cada pasta do ateliê, de 00 a 20.</p>
          </div>
          <ol className="flex h-56 items-end gap-1 border-b border-ink pt-6" aria-label="Arquivos por pasta">
            {porPasta.map((p) => (
              <li key={p.pasta} className="flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-1" title={`${p.pasta} ${p.nome}: ${p.arquivos}`}>
                <span className="text-caption text-ink-muted tabular-nums">{p.arquivos}</span>
                <span aria-hidden="true" className="w-full rounded-t-sm bg-ink" style={{ height: `${(p.arquivos / max) * 100}%`, minHeight: p.arquivos ? 2 : 0 }} />
                <span className="sr-only">
                  {p.pasta} {p.nome}: {p.arquivos} arquivos
                </span>
              </li>
            ))}
          </ol>
          <ol aria-hidden="true" className="-mt-3 flex gap-1">
            {porPasta.map((p) => (
              <li key={p.pasta} className="min-w-0 flex-1 text-center text-caption text-ink-muted tabular-nums">
                {p.pasta}
              </li>
            ))}
          </ol>
        </section>

        <section aria-labelledby="estudio-atividade" className="flex min-w-0 flex-col gap-4 rounded-md bg-mist-100 p-5">
          <h2 id="estudio-atividade" className="text-ui font-bold text-ink">
            Modificados agora há pouco
          </h2>
          <ol className="flex flex-col gap-1">
            {recentes.slice(0, 5).map((a) => (
              <li key={a.href} className="flex gap-3 rounded-sm bg-paper p-3">
                <span aria-hidden="true" className="mt-2 size-2 shrink-0 rounded-full bg-ink" />
                <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                  <Link href={a.href} className="text-ui font-medium break-words text-ink underline-offset-2 hover:underline">
                    {a.titulo}
                  </Link>
                  <time dateTime={a.mtime} className="text-caption text-ink-muted tabular-nums">
                    {formatarData(a.mtime)}
                  </time>
                </div>
              </li>
            ))}
          </ol>
        </section>
      </div>

      <section aria-labelledby="estudio-recentes" className="flex flex-col gap-4">
        <h2 id="estudio-recentes" className="text-ui font-bold text-ink">
          Arquivos modificados mais recentemente
        </h2>
        <ArquivosTable rows={recentes} caption="Arquivos modificados mais recentemente em criacao" comPasta pageSize={10} />
      </section>
    </div>
  )
}
