import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"

import { TabelaEquivalente } from "@/components/admin/leitoras"
import { paragrafosDe } from "@/components/admin/paragrafos"
import { SectionHeader } from "@/components/koru/section-header"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { abandonoDe, periodoValido, resumoLeitoras } from "../../../_lib/leitoras"
import { lerTexto } from "../../../_lib/textos"

interface Props {
  params: Promise<{ slug: string[] }>
  searchParams: Promise<{ periodo?: string }>
}

export const metadata: Metadata = { title: "Onde as leitoras param" }

const fmt = new Intl.NumberFormat("pt-BR")
const NOME_PERIODO = { hoje: "hoje", "7d": "nos últimos 7 dias", "30d": "nos últimos 30 dias" } as const

/*
 * Detalhe de uma história (ANL-03): o funil com números e, no próprio texto
 * em miniatura, uma marca na margem onde as leitoras param.
 */
export default async function LeitorasHistoriaPage({ params, searchParams }: Props) {
  const slug = (await params).slug.map(decodeURIComponent).join("/")
  const periodo = periodoValido((await searchParams).periodo)
  const [texto, resumo] = await Promise.all([lerTexto(slug), resumoLeitoras(periodo)])
  if (!texto) notFound()

  const funil = resumo.obras.find((o) => o.slug === slug)
  const paragrafos = paragrafosDe(texto.corpo)
  const abandono = await abandonoDe(slug, periodo, paragrafos.length)
  const porParagrafo = new Map(abandono.map((a) => [a.paragrafo, a.pararamAqui]))
  const max = Math.max(...abandono.map((a) => a.pararamAqui), 1)

  const etapas = funil
    ? [
        { rotulo: "Abriram", valor: funil.abriram },
        { rotulo: "Começaram", valor: funil.comecaram },
        { rotulo: "Chegaram à metade", valor: funil.metade },
        { rotulo: "Terminaram", valor: funil.terminaram },
        { rotulo: "Ouviram", valor: funil.ouviram },
      ]
    : []

  return (
    <div className="flex flex-col gap-8">
      <Link
        href={`/admin/leitoras?periodo=${periodo}`}
        className="inline-flex h-11 items-center self-start text-ui underline underline-offset-4"
      >
        ← Leitoras
      </Link>
      <div>
        <h1 className="font-serif text-title font-medium md:text-title-lg">{texto.titulo}</h1>
        <p className="mt-2 text-ui">Leituras {NOME_PERIODO[periodo]}.</p>
      </div>

      {funil ? (
        <dl className="flex flex-col" data-slot="funil">
          {etapas.map((e) => (
            <div key={e.rotulo} className="grid grid-cols-[1fr_auto] items-center gap-x-3 border-b border-ink py-3">
              <dt className="text-ui">{e.rotulo}</dt>
              <dd className="font-display text-obra font-extrabold tabular-nums">{fmt.format(e.valor)}</dd>
              <span aria-hidden="true" className="col-span-2 mt-2 block h-1 bg-mist-200">
                <span
                  className="block h-full bg-ink"
                  style={{ width: `${(e.valor / Math.max(funil.abriram, 1)) * 100}%` }}
                />
              </span>
            </div>
          ))}
        </dl>
      ) : (
        <p className="font-serif text-obra">Ninguém abriu esta história neste período.</p>
      )}

      <section aria-labelledby="onde-param">
        <SectionHeader titulo="Onde param" id="onde-param" />
        {abandono.length === 0 ? (
          <p className="text-ui">Ninguém parou no meio deste texto.</p>
        ) : (
          <>
            <p className="mb-3 text-caption">A marca na margem mostra onde as leitoras pararam de ler.</p>
            <ol className="flex flex-col">
              {paragrafos.map((p, i) => {
                const n = porParagrafo.get(`p-${i + 1}`) ?? 0
                return (
                  <li
                    key={i}
                    id={`p-${i + 1}`}
                    className={n ? "grid grid-cols-[4.5rem_1fr] gap-3 bg-mist-50 py-2" : "grid grid-cols-[4.5rem_1fr] gap-3 py-1"}
                  >
                    <span className="flex flex-col items-end justify-start gap-1 pt-1">
                      {n > 0 && (
                        <>
                          <span className="block h-1 bg-ink" style={{ width: `${(n / max) * 100}%` }} aria-hidden="true" />
                          <span className="text-caption font-bold tabular-nums">{n} pararam</span>
                        </>
                      )}
                    </span>
                    <p className="line-clamp-2 font-serif text-caption">{p}</p>
                  </li>
                )
              })}
            </ol>
            <TabelaEquivalente rotulo="Onde param, em tabela">
              <Table rotulo="Onde param, em tabela">
                <TableHeader>
                  <TableRow>
                    <TableHead>Parágrafo</TableHead>
                    <TableHead className="text-right">Pararam aqui</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {abandono.map((a) => (
                    <TableRow key={a.paragrafo}>
                      <TableHead scope="row" className="h-auto py-3 font-normal">
                        {a.paragrafo.replace("p-", "")}º: {paragrafos[Number(a.paragrafo.slice(2)) - 1]?.slice(0, 60) ?? ""}…
                      </TableHead>
                      <TableCell className="text-right tabular-nums">{fmt.format(a.pararamAqui)}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TabelaEquivalente>
          </>
        )}
      </section>
    </div>
  )
}
