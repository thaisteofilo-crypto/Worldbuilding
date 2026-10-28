import Link from "next/link"

import type { FunilObra, PeriodoLeitoras, ResumoLeitoras } from "@/lib/contracts"
import { CharacterDot } from "@/components/koru/character-dot"
import { SectionHeader } from "@/components/koru/section-header"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Ilustracao } from "@/components/koru/ilustracao"

/*
 * Painel "Leitoras" (ANL-03), com os componentes do leitor (linha de índice,
 * fio de 1px, bolinha). Números só nos 4 do topo; as listas mostram forma
 * (barras) e cada gráfico tem a tabela equivalente logo abaixo.
 */

const fmt = new Intl.NumberFormat("pt-BR")

export function Numeros({ resumo }: { resumo: ResumoLeitoras }) {
  const itens = [
    { rotulo: "Entraram", valor: resumo.entraram, dica: "pessoas que abriram o site" },
    { rotulo: "Leram", valor: resumo.leram, dica: "começaram uma história" },
    { rotulo: "Terminaram", valor: resumo.terminaram, dica: "chegaram ao fim de uma história" },
    { rotulo: "Voltaram", valor: resumo.voltaram, dica: "vieram mais de um dia" },
  ]
  return (
    <dl className="grid grid-cols-2 gap-px border border-ink bg-ink md:grid-cols-4" data-slot="numeros">
      {itens.map((i) => (
        <div key={i.rotulo} className="flex flex-col-reverse gap-1 bg-paper p-4">
          <dt className="text-ui">
            <span className="font-bold">{i.rotulo}</span>
            <span className="sr-only">: {i.dica}</span>
          </dt>
          <dd className="font-display text-section font-extrabold leading-none tabular-nums md:text-section-lg">
            {fmt.format(i.valor)}
          </dd>
        </div>
      ))}
    </dl>
  )
}

/** Funil horizontal sem números: 4 barras que encolhem (abriram → terminaram). */
function Funil({ o }: { o: FunilObra }) {
  const base = Math.max(o.abriram, 1)
  const barras = [o.abriram, o.comecaram, o.metade, o.terminaram]
  return (
    <span aria-hidden="true" className="flex w-24 shrink-0 flex-col gap-0.5 sm:w-40">
      {barras.map((v, i) => (
        <span key={i} className="block h-1 bg-mist-200">
          <span className="block h-full bg-ink" style={{ width: `${(v / base) * 100}%` }} />
        </span>
      ))}
    </span>
  )
}

function resumoFunil(o: FunilObra) {
  return `${o.abriram} abriram, ${o.comecaram} começaram, ${o.metade} chegaram à metade, ${o.terminaram} terminaram, ${o.ouviram} ouviram`
}

export function Historias({ obras, periodo }: { obras: FunilObra[]; periodo: PeriodoLeitoras }) {
  return (
    <section aria-labelledby="historias">
      <SectionHeader titulo="Histórias" id="historias" />
      <p className="mb-2 text-caption">Cada barra: abriram, começaram, metade, terminaram. Toque para ver onde param.</p>
      <ul>
        {obras.map((o) => (
          <li key={o.slug} className="border-b border-ink">
            <Link
              href={`/admin/leitoras/${o.slug}?periodo=${periodo}`}
              className="group flex min-h-14 items-center gap-3 px-1 py-3 transition-[background-color] duration-150 hover:bg-mist-50"
            >
              <CharacterDot
                label={o.personagem ?? "Livro"}
                personagem={o.personagem ?? undefined}
                cor={o.personagem ? undefined : "var(--color-temu)"}
                decorativa
              />
              <span className="min-w-0 flex-1 truncate font-serif text-obra font-bold md:font-normal md:wght-hover">
                {o.titulo}
              </span>
              <span className="sr-only">: {resumoFunil(o)}</span>
              <Funil o={o} />
            </Link>
          </li>
        ))}
      </ul>
      <TabelaEquivalente rotulo="Histórias em tabela">
        <Table rotulo="Histórias em tabela">
          <TableHeader>
            <TableRow>
              <TableHead>História</TableHead>
              <TableHead className="text-right">Abriram</TableHead>
              <TableHead className="text-right">Começaram</TableHead>
              <TableHead className="text-right">Metade</TableHead>
              <TableHead className="text-right">Terminaram</TableHead>
              <TableHead className="text-right">Ouviram</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {obras.map((o) => (
              <TableRow key={o.slug}>
                <TableHead scope="row" className="h-auto py-3 font-normal">
                  {o.titulo}
                </TableHead>
                <TableCell className="text-right tabular-nums">{fmt.format(o.abriram)}</TableCell>
                <TableCell className="text-right tabular-nums">{fmt.format(o.comecaram)}</TableCell>
                <TableCell className="text-right tabular-nums">{fmt.format(o.metade)}</TableCell>
                <TableCell className="text-right tabular-nums">{fmt.format(o.terminaram)}</TableCell>
                <TableCell className="text-right tabular-nums">{fmt.format(o.ouviram)}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TabelaEquivalente>
    </section>
  )
}

export function Origens({ origens }: { origens: ResumoLeitoras["origens"] }) {
  const max = Math.max(...origens.map((o) => o.visitas), 1)
  return (
    <section aria-labelledby="origens">
      <SectionHeader titulo="De onde vieram" id="origens" />
      <ul>
        {origens.slice(0, 5).map((o) => (
          <li key={o.origem} className="flex min-h-12 items-center gap-3 border-b border-mist-200 py-2">
            <span className="w-32 shrink-0 text-ui sm:w-44">{o.origem}</span>
            <span className="sr-only">: {o.visitas} {o.visitas === 1 ? "visita" : "visitas"}</span>
            <span aria-hidden="true" className="block h-1 flex-1 bg-mist-200">
              <span className="block h-full bg-ink" style={{ width: `${(o.visitas / max) * 100}%` }} />
            </span>
          </li>
        ))}
      </ul>
      <TabelaEquivalente rotulo="Origens em tabela">
        <Table rotulo="Origens em tabela">
          <TableHeader>
            <TableRow>
              <TableHead>Origem</TableHead>
              <TableHead className="text-right">Visitas</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {origens.slice(0, 5).map((o) => (
              <TableRow key={o.origem}>
                <TableHead scope="row" className="h-auto py-3 font-normal">
                  {o.origem}
                </TableHead>
                <TableCell className="text-right tabular-nums">{fmt.format(o.visitas)}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TabelaEquivalente>
    </section>
  )
}

export function TabelaEquivalente({ rotulo, children }: { rotulo: string; children: React.ReactNode }) {
  return (
    <details className="group/tab mt-3">
      <summary className="inline-flex h-11 cursor-pointer list-none items-center gap-2 text-ui underline underline-offset-4">
        Ver em tabela
        <span className="sr-only">: {rotulo}</span>
      </summary>
      <div className="mt-2">{children}</div>
    </details>
  )
}

export function SemLeitoras({ periodo }: { periodo: PeriodoLeitoras }) {
  return (
    <div className="flex flex-col items-center gap-4 py-10 text-center">
      <Ilustracao nome="vazio" alt="" admin className="w-56" />
      <p className="max-w-[32ch] font-serif text-obra">
        {periodo === "hoje" ? "Ninguém passou por aqui hoje ainda." : "Ainda não há leituras neste período."}
      </p>
    </div>
  )
}
