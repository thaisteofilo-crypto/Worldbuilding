import type { Metadata } from "next"
import { notFound } from "next/navigation"

import { TabelaEquivalente } from "@/components/admin/leitoras"
import { paragrafosDe } from "@/components/admin/paragrafos"
import { SeletorPeriodo } from "@/components/admin/seletor-periodo"
import { BotaoLink } from "@/components/ui/botao-link"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { abandonoDe, periodoValido, resumoLeitoras } from "../../../_lib/leitoras"
import { lerTexto } from "../../../_lib/textos"

interface Props {
  params: Promise<{ slug: string[] }>
  searchParams: Promise<{ periodo?: string }>
}

export const metadata: Metadata = { title: "Onde as leitoras param" }

const fmt = new Intl.NumberFormat("pt-BR")
const pct = (parte: number, todo: number) => (todo > 0 ? `${Math.round((parte / todo) * 100)}%` : "0%")
const NOME_SECAO: Record<string, string> = { biblia: "Bíblia do Mundo", contos: "Conto", livro: "Livro" }
const TOP = 5

/*
 * Detalhe de uma obra (ADM-13). Ordem = importância = DOM:
 *   1. o título, de onde estou (linha "Leitoras · seção" logo abaixo, sem
 *      link: o menu já leva a Leitoras, PAR-04), o período e a ÚNICA ação primária,
 *      "Abrir no editor" (ver onde param → mexer no texto);
 *   2. o funil em % de quem abriu (mesma escala, sempre aberto);
 *   3. "onde param": os 5 parágrafos onde mais leitoras pararam. Em cada um,
 *      o número (o dado), o parágrafo INTEIRO (sem corte, RESP-01) e, por
 *      último, a posição "Parágrafo 5 de 82" (metadado abaixo, HIE-03).
 * Vazio: diz o que houve e dá a próxima ação (outro período ou divulgar).
 * Tamanhos: título, 24 (h2) e 16. Carregando: loading.tsx desta rota.
 */
export default async function LeitorasHistoriaPage({ params, searchParams }: Props) {
  const slug = (await params).slug.map(decodeURIComponent).join("/")
  const periodo = periodoValido((await searchParams).periodo)
  const [texto, resumo] = await Promise.all([lerTexto(slug), resumoLeitoras(periodo)])
  if (!texto) notFound()

  const funil = resumo.obras.find((o) => o.slug === slug)
  const paragrafos = paragrafosDe(texto.corpo)
  const abandono = await abandonoDe(slug, periodo, paragrafos.length)
  const totalPararam = abandono.reduce((s, a) => s + a.pararamAqui, 0)
  const top = [...abandono].sort((a, b) => b.pararamAqui - a.pararamAqui).slice(0, TOP)
  const max = Math.max(...top.map((a) => a.pararamAqui), 1)
  const secao = NOME_SECAO[slug.split("/")[0]] ?? "Texto"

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
    <div className="flex flex-col gap-8 md:gap-12">
      <div className="flex flex-col gap-4">
        <div className="flex flex-col gap-1">
          <h1 className="font-display text-title font-light md:text-title-lg">{texto.titulo}</h1>
          <p className="text-ui text-ink-muted">Leitoras · {secao}: onde as leitoras param</p>
        </div>
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <SeletorPeriodo periodo={periodo} />
          <BotaoLink href={`/admin/texto/${slug}`}>Abrir no editor</BotaoLink>
        </div>
      </div>

      <section aria-labelledby="funil" className="flex flex-col gap-3">
        <h2 id="funil" className="font-serif text-obra font-bold">
          Do começo ao fim
        </h2>
        {funil ? (
          <>
            <p className="max-w-[60ch] text-ui text-ink-muted">Porcentagem de quem abriu a obra. A barra vai de 0 a 100%.</p>
            <dl className="flex flex-col" data-slot="funil">
              {etapas.map((e) => (
                <div
                  key={e.rotulo}
                  className="grid min-h-12 grid-cols-[minmax(0,9rem)_minmax(0,1fr)_auto] items-center gap-x-3 border-b border-mist-200 py-2 sm:grid-cols-[12rem_minmax(0,1fr)_8rem]"
                >
                  <dt className="text-ui">{e.rotulo}</dt>
                  <span aria-hidden="true" className="block h-2 rounded-full bg-mist-100">
                    <span
                      className="block h-full rounded-full bg-ink"
                      style={{ width: e.valor > 0 ? `max(${(e.valor / Math.max(funil.abriram, 1)) * 100}%, 4px)` : 0 }}
                    />
                  </span>
                  <dd className="text-right text-ui tabular-nums">
                    <span className="font-bold">{pct(e.valor, funil.abriram)}</span>{" "}
                    <span className="text-ink-muted">({fmt.format(e.valor)})</span>
                  </dd>
                </div>
              ))}
            </dl>
          </>
        ) : (
          <div data-slot="sem-leituras-obra" className="flex flex-col items-start gap-3">
            <p className="max-w-[40ch] font-serif text-obra">Ninguém abriu esta obra neste período.</p>
            <p className="max-w-[60ch] text-ui">
              {periodo === "30d"
                ? "Divulgar a obra traz leitoras novas; os números aparecem aqui no dia seguinte."
                : "Troque o período acima para 30 dias, ou divulgue a obra para trazer leitoras novas."}
            </p>
            <BotaoLink href={`/admin/conexoes?obra=${slug}#divulgar`} variant="secundaria">
              Divulgar esta obra
            </BotaoLink>
          </div>
        )}
      </section>

      <section aria-labelledby="onde-param" className="flex flex-col gap-3">
        <h2 id="onde-param" className="font-serif text-obra font-bold">
          Onde param
        </h2>
        {top.length === 0 ? (
          <p className="max-w-[60ch] text-ui">
            {funil
              ? "Ninguém parou no meio deste texto neste período: quem começou, foi até o fim ou ainda está lendo."
              : "Sem leituras no período, não há onde parar."}
          </p>
        ) : (
          <>
            <p className="max-w-[60ch] text-ui text-ink-muted">
              Os {top.length} parágrafos onde mais leitoras pararam de ler, do maior para o menor.
            </p>
            <ol className="flex flex-col" data-slot="onde-param">
              {top.map((a) => {
                const n = Number(a.paragrafo.slice(2))
                return (
                  <li key={a.paragrafo} className="flex flex-col gap-2 border-b border-mist-200 py-4">
                    <div className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-x-4">
                      <span className="text-ui font-bold tabular-nums">
                        {fmt.format(a.pararamAqui)} {a.pararamAqui === 1 ? "parou" : "pararam"}
                      </span>
                      <span aria-hidden="true" className="block h-2 rounded-full bg-mist-100">
                        <span className="block h-full rounded-full bg-ink" style={{ width: `${(a.pararamAqui / max) * 100}%` }} />
                      </span>
                    </div>
                    {/* Parágrafo inteiro, sem corte (RESP-01), na medida de leitura (ADM-11: ≤ 75 car./linha). */}
                    <blockquote className="max-w-[58ch] font-serif text-ui">{paragrafos[n - 1] ?? ""}</blockquote>
                    <p className="text-ui text-ink-muted">
                      Parágrafo {n} de {paragrafos.length}
                    </p>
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
                    <TableHead className="text-right">De quem parou</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {[...abandono].sort((a, b) => b.pararamAqui - a.pararamAqui).map((a) => (
                    <TableRow key={a.paragrafo}>
                      <TableHead scope="row" className="h-auto py-3 font-normal">
                        {a.paragrafo.replace("p-", "")}º: {paragrafos[Number(a.paragrafo.slice(2)) - 1]?.slice(0, 60) ?? ""}…
                      </TableHead>
                      <TableCell className="text-right tabular-nums">{fmt.format(a.pararamAqui)}</TableCell>
                      <TableCell className="text-right tabular-nums">{pct(a.pararamAqui, totalPararam)}</TableCell>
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
