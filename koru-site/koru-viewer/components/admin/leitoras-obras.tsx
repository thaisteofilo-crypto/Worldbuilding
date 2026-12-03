"use client"

import * as React from "react"
import { DropdownMenu } from "radix-ui"
import { CaretDownIcon } from "@phosphor-icons/react"

import type { FunilObra, PeriodoLeitoras } from "@/lib/contracts"
import { Button } from "@/components/ui/button"
import { BotaoLink } from "@/components/ui/botao-link"
import { EscolhaMenu, ItemMenu, MenuOpcoes } from "@/components/admin/menu-opcoes"
import { cn } from "@/lib/utils"

/*
 * "Quem chegou ao fim, por obra" (ADM-13, tarefa A2). Ordem = importância = DOM:
 *   1. a resposta de A2 sem cálculo e sem rolar: "Maior taxa de fim: <obra>"
 *      e a ÚNICA ação primária da tela, "Ver onde param" nessa obra
 *      (PAR-03); "Outra obra" abre a mesma tela para qualquer obra;
 *   2. a lista de medidores (dataviz: meter list) AGRUPADA na ordem do site
 *      (Bíblia do Mundo → Contos → Livro; HIE-02: lista > 7 itens agrupada),
 *      todas as barras na MESMA escala (0 a 100% de quem abriu a obra).
 *      As linhas não são links: o caminho para o detalhe é a ação do topo
 *      (≤ 12 interativos por tela, PAR-03).
 * Taxa por obra = terminaram ÷ abriram a obra (nomeada em cada linha:
 * "12 terminaram de 21 que abriram"). A taxa do topo da tela é outra conta
 * (de quem começou a ler) e diz isso no próprio rótulo (ADM-13).
 * Obras com menos de 5 aberturas vão para o fim do grupo e não disputam.
 * Tamanhos: 24 (número) e 16 (o resto): 3 níveis com o título (HIE-01).
 */

export const POUCAS_ABERTURAS = 5

export type OrdemObras = "taxa" | "abertas" | "site"

const ORDENS = [
  { valor: "taxa", rotulo: "Maior taxa de fim" },
  { valor: "abertas", rotulo: "Mais pessoas que abriram" },
  { valor: "site", rotulo: "Ordem do site" },
] as const satisfies readonly { valor: OrdemObras; rotulo: string }[]

export const GRUPOS_OBRA = [
  { secao: "biblia", nome: "Bíblia do Mundo" },
  { secao: "contos", nome: "Contos" },
  { secao: "livro", nome: "Livro" },
] as const

type Secao = (typeof GRUPOS_OBRA)[number]["secao"]

const fmt = new Intl.NumberFormat("pt-BR")
const pct = (v: number) => `${Math.round(v * 100)}%`

/** Proporção de quem abriu e chegou ao fim (0 a 1). */
export function taxaDeFim(o: Pick<FunilObra, "abriram" | "terminaram">): number {
  return o.abriram > 0 ? Math.min(1, o.terminaram / o.abriram) : 0
}

function secaoDe(slug: string): Secao | null {
  const s = slug.split("/")[0]
  return GRUPOS_OBRA.some((g) => g.secao === s) ? (s as Secao) : null
}

const poucas = (o: FunilObra) => o.abriram < POUCAS_ABERTURAS

/** Ordena sem mexer na lista original. Na taxa, amostras pequenas vão para o fim. */
export function ordenarObras(obras: readonly FunilObra[], ordem: OrdemObras): FunilObra[] {
  const lista = obras.map((o, i) => ({ o, i }))
  lista.sort((a, b) => {
    if (ordem === "abertas") return b.o.abriram - a.o.abriram || a.i - b.i
    if (ordem === "site") return a.o.slug.localeCompare(b.o.slug, "pt-BR", { numeric: true })
    return (
      Number(poucas(a.o)) - Number(poucas(b.o)) ||
      taxaDeFim(b.o) - taxaDeFim(a.o) ||
      b.o.abriram - a.o.abriram ||
      a.i - b.i
    )
  })
  return lista.map((x) => x.o)
}

/** A obra com a maior taxa de fim entre as que têm amostra suficiente. */
export function obraLider(obras: readonly FunilObra[]): FunilObra | null {
  const validas = obras.filter((o) => !poucas(o) && o.terminaram > 0)
  return validas.length ? ordenarObras(validas, "taxa")[0] : null
}

/** Separa por seção, na ordem do site; obras fora das 3 seções vão para "Outros textos". */
export function agruparObras(obras: readonly FunilObra[]): { nome: string; id: string; obras: FunilObra[] }[] {
  const grupos: { nome: string; id: string; obras: FunilObra[] }[] = GRUPOS_OBRA.map((g) => ({
    nome: g.nome,
    id: g.secao,
    obras: obras.filter((o) => secaoDe(o.slug) === g.secao),
  }))
  const outros = obras.filter((o) => secaoDe(o.slug) === null)
  if (outros.length) grupos.push({ nome: "Outros textos", id: "outros", obras: outros })
  return grupos.filter((g) => g.obras.length > 0)
}

const hrefDetalhe = (slug: string, periodo: PeriodoLeitoras) => `/admin/leitoras/${slug}?periodo=${periodo}`

function LinhaObra({ o, lider }: { o: FunilObra; lider: boolean }) {
  const taxa = taxaDeFim(o)
  return (
    <li
      data-slot="linha-obra"
      data-lider={lider || undefined}
      className={cn(
        "grid min-h-12 grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-1.5 border-b border-mist-200 px-2 py-3 md:grid-cols-[minmax(0,1fr)_minmax(0,14rem)_4.5rem]",
        lider && "bg-mist-50"
      )}
    >
      <span className="flex min-w-0 flex-col gap-0.5">
        <span className="min-w-0 text-ui font-bold">{o.titulo}</span>
        <span className="text-ui text-ink-muted">
          {lider && <span className="font-bold text-ink">Maior taxa de fim · </span>}
          {fmt.format(o.terminaram)} {o.terminaram === 1 ? "terminou" : "terminaram"} de {fmt.format(o.abriram)} que abriram
          {poucas(o) && " · poucas leituras"}
        </span>
      </span>
      <span className="col-start-2 row-start-1 text-right font-display text-obra font-light tabular-nums md:col-start-3">
        {pct(taxa)}
        <span className="sr-only"> de quem abriu chegou ao fim</span>
      </span>
      {/* Barra na mesma escala (0–100% de quem abriu) para todas as obras. */}
      <span aria-hidden="true" className="col-span-2 block h-2 rounded-full bg-mist-100 md:col-span-1 md:col-start-2 md:row-start-1">
        <span className="block h-full rounded-full bg-ink" style={{ width: taxa > 0 ? `max(${taxa * 100}%, 4px)` : 0 }} />
      </span>
    </li>
  )
}

/** Gatilho em pílula secundária com seta (abre um menu). */
function Gatilho({ children, ...props }: React.ComponentProps<typeof Button>) {
  return (
    <Button variant="secundaria" size="compacto" {...props}>
      {children}
      <CaretDownIcon aria-hidden="true" />
    </Button>
  )
}

/** "Outra obra": a mesma tela de "onde param" para qualquer obra, agrupada como a lista. */
export function OutraObra({ obras, periodo }: { obras: readonly FunilObra[]; periodo: PeriodoLeitoras }) {
  const grupos = agruparObras(ordenarObras(obras, "site"))
  return (
    <MenuOpcoes rotulo="Ver onde param em outra obra" alinhar="start" gatilho={<Gatilho>Outra obra</Gatilho>}>
      {grupos.map((g) => (
        <DropdownMenu.Group key={g.id}>
          <DropdownMenu.Label className="px-3.5 pb-1 pt-2 text-ui text-ink-muted">{g.nome}</DropdownMenu.Label>
          {g.obras.map((o) => (
            <ItemMenu key={o.slug} href={hrefDetalhe(o.slug, periodo)} className="min-h-12">
              {o.titulo}
            </ItemMenu>
          ))}
        </DropdownMenu.Group>
      ))}
    </MenuOpcoes>
  )
}

export function ObrasLeitoras({
  obras,
  periodo,
  ordemInicial = "taxa",
}: {
  obras: readonly FunilObra[]
  periodo: PeriodoLeitoras
  ordemInicial?: OrdemObras
}) {
  const [ordem, setOrdem] = React.useState<OrdemObras>(ordemInicial)
  const lider = React.useMemo(() => obraLider(obras), [obras])
  const grupos = React.useMemo(() => agruparObras(ordenarObras(obras, ordem)), [obras, ordem])
  const nomeOrdem = ORDENS.find((o) => o.valor === ordem)?.rotulo ?? ""

  return (
    <section aria-labelledby="obras" data-slot="obras-leitoras" className="flex flex-col gap-4 md:gap-6">
      <h2 id="obras" className="font-serif text-obra font-bold">
        Quem chegou ao fim, por obra
      </h2>

      {/* 1. A resposta de A2 e a ação primária da tela. */}
      <div data-slot="destaque-obra" className="flex flex-col gap-3">
        {lider ? (
          <p className="text-ui">
            Maior taxa de fim: <span className="font-bold">{lider.titulo}</span>, {pct(taxaDeFim(lider))} de quem abriu (
            {fmt.format(lider.terminaram)} de {fmt.format(lider.abriram)}).
          </p>
        ) : (
          <p className="text-ui">
            {obras.length
              ? `Ainda não dá para comparar: nenhuma obra tem ${POUCAS_ABERTURAS} aberturas com alguém chegando ao fim.`
              : "Nenhuma obra foi aberta neste período."}
          </p>
        )}
        <div className="flex flex-wrap gap-2.5">
          {lider ? (
            <BotaoLink href={hrefDetalhe(lider.slug, periodo)}>Ver onde param</BotaoLink>
          ) : (
            <BotaoLink href="/admin/conexoes#divulgar">Divulgar uma obra</BotaoLink>
          )}
          {obras.length > 0 && <OutraObra obras={obras} periodo={periodo} />}
        </div>
      </div>

      {obras.length > 0 && (
        <>
          <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
            <p className="max-w-[60ch] text-ui text-ink-muted">
              A porcentagem é de quem abriu a obra; a barra vai de 0 a 100%.
            </p>
            <MenuOpcoes rotulo={`Ordenar por: ${nomeOrdem}`} gatilho={<Gatilho aria-label={`Ordenar por: ${nomeOrdem}`}>Ordenar</Gatilho>}>
              <EscolhaMenu rotulo="Ordenar dentro de cada grupo" valor={ordem} opcoes={[...ORDENS]} aoEscolher={setOrdem} />
            </MenuOpcoes>
          </div>

          {/* 2. Medidores agrupados na ordem do site. */}
          <div data-slot="grupos-obras" className="flex flex-col gap-8">
            {grupos.map((g) => (
              <div key={g.id} className="flex flex-col gap-2">
                <h3 id={`grupo-obra-${g.id}`} className="text-ui font-bold">
                  {g.nome}
                </h3>
                <ol aria-labelledby={`grupo-obra-${g.id}`} className="flex flex-col">
                  {g.obras.map((o) => (
                    <LinhaObra key={o.slug} o={o} lider={lider?.slug === o.slug} />
                  ))}
                </ol>
              </div>
            ))}
          </div>

          {obras.some(poucas) && (
            <p className="max-w-[60ch] text-ui text-ink-muted">
              Obras com menos de {POUCAS_ABERTURAS} aberturas ficam no fim do grupo e não disputam a maior taxa: com tão
              poucas leitoras, a porcentagem muda muito de um dia para o outro.
            </p>
          )}
        </>
      )}
    </section>
  )
}
