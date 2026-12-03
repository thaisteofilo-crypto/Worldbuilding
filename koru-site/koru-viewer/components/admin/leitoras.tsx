import type { FunilObra, PeriodoLeitoras, ResumoLeitoras } from "@/lib/contracts"
import { dataCurta } from "@/components/admin/estado"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Ilustracao } from "@/components/koru/ilustracao"
import { DETALHES_SUAVE } from "@/components/koru/detalhes"
import { Skeleton, SkeletonContainer } from "@/components/ui/skeleton"
import { Button } from "@/components/ui/button"
import { BotaoLink } from "@/components/ui/botao-link"
import { cn } from "@/lib/utils"

/*
 * Painel "Leitoras" (ANL-03, ADM-13), na ordem da tarefa (ordem visual = DOM):
 *   1. três taxas no topo: rótulo, número e de onde ele saiu, nesta ordem;
 *   2. obras (components/admin/leitoras-obras.tsx): a resposta de A2 e a
 *      única ação primária, depois os medidores agrupados por seção;
 *   3. de onde vieram, juntado por rede, com % do total;
 *   4. contas (antes Site → Cadastros) e o aviso sobre quem lê sem conta
 *      (apoio: fica no fim, não entre os números e a lista; HIE-01).
 * Cada gráfico tem a tabela equivalente ("Ver em tabela"). Sem siglas.
 * Tamanhos: título, 24 (números e h2) e 16: 3 níveis (HIE-01, TIP-01).
 */

const fmt = new Intl.NumberFormat("pt-BR")
const pct = (parte: number, todo: number) => (todo > 0 ? `${Math.round((parte / todo) * 100)}%` : "0%")

export function Taxas({ resumo }: { resumo: ResumoLeitoras }) {
  const itens = [
    {
      valor: pct(resumo.leram, resumo.entraram),
      rotulo: "Começaram uma história",
      base: `${fmt.format(resumo.leram)} de ${fmt.format(resumo.entraram)} que entraram no site`,
    },
    {
      valor: pct(resumo.terminaram, resumo.leram),
      rotulo: "Terminaram, de quem começou",
      base: `${fmt.format(resumo.terminaram)} de ${fmt.format(resumo.leram)} que começaram a ler`,
    },
    {
      valor: fmt.format(resumo.voltaram),
      rotulo: "Voltaram",
      base: "contas que vieram em mais de um dia (quem lê sem conta não entra, veja em Contas)",
    },
  ]
  return (
    <section aria-labelledby="taxas" data-slot="taxas" className="flex flex-col gap-3">
      <h2 id="taxas" className="sr-only">
        Resumo do período
      </h2>
      {/*
        Uma linha por taxa (como os medidores das obras): rótulo e número na
        mesma linha, a base logo abaixo do rótulo. Ordem na tela = DOM, sem
        colunas que obriguem a ler de baixo para cima (HIE-01).
      */}
      <dl className="flex flex-col">
        {itens.map((i) => (
          <div
            key={i.rotulo}
            className="grid min-h-12 grid-cols-[minmax(0,1fr)_auto] items-baseline gap-x-4 gap-y-0.5 border-b border-mist-200 py-2.5 first:border-t first:border-t-ink"
          >
            <dt className="text-ui font-bold">{i.rotulo}</dt>
            <dd className="col-start-2 row-span-2 row-start-1 self-center text-right font-display text-obra font-light leading-tight tabular-nums">
              {i.valor}
            </dd>
            <dd className="text-ui text-ink-muted">{i.base}</dd>
          </div>
        ))}
      </dl>
    </section>
  )
}

/** Aviso sempre visível (não só para leitor de tela): o limite do "voltaram". Fica com as contas, no fim. */
export function AvisoSemConta() {
  return (
    <p data-slot="aviso-sem-conta" className="max-w-[60ch] text-ui text-ink-muted">
      <span className="font-bold text-ink">Sobre quem lê sem conta: </span>
      por privacidade, elas recebem um código novo a cada dia. Por isso “voltaram” conta só quem tem conta, e em 7 ou 30
      dias a mesma pessoa sem conta pode contar mais de uma vez.
    </p>
  )
}

export function Origens({ origens }: { origens: ResumoLeitoras["origens"] }) {
  const total = origens.reduce((s, o) => s + o.visitas, 0)
  return (
    <section aria-labelledby="origens" className="flex flex-col gap-3">
      <h2 id="origens" className="font-serif text-obra font-bold">
        De onde vieram
      </h2>
      <p className="max-w-[60ch] text-ui text-ink-muted">Visitas do período juntadas por rede. A barra vai de 0 a 100% do total.</p>
      <ul className="flex flex-col">
        {origens.map((o) => (
          <li
            key={o.origem}
            className="grid min-h-12 grid-cols-[minmax(0,7rem)_minmax(0,1fr)_3.5rem] items-center gap-x-3 border-b border-mist-200 py-2 sm:grid-cols-[10rem_minmax(0,1fr)_4.5rem]"
          >
            <span className="text-ui">
              {o.origem}
              <span className="sr-only">: {pct(o.visitas, total)}, {fmt.format(o.visitas)} visitas</span>
            </span>
            <span aria-hidden="true" className="block h-2 rounded-full bg-mist-100">
              <span
                className="block h-full rounded-full bg-ink"
                style={{ width: `max(${(o.visitas / Math.max(total, 1)) * 100}%, 4px)` }}
              />
            </span>
            <span aria-hidden="true" className="flex flex-col items-end leading-tight">
              <span className="text-ui font-bold tabular-nums">{pct(o.visitas, total)}</span>
              <span className="text-ui text-ink-muted tabular-nums">{fmt.format(o.visitas)}</span>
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
              <TableHead className="text-right">Do total</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {origens.map((o) => (
              <TableRow key={o.origem}>
                <TableHead scope="row" className="h-auto py-3 font-normal">
                  {o.origem}
                </TableHead>
                <TableCell className="text-right tabular-nums">{fmt.format(o.visitas)}</TableCell>
                <TableCell className="text-right tabular-nums">{pct(o.visitas, total)}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TabelaEquivalente>
    </section>
  )
}

/** O funil inteiro de cada obra, em tabela (abriram → ouviram). */
export function TabelaObras({ obras }: { obras: readonly FunilObra[] }) {
  return (
    <TabelaEquivalente rotulo="Obras em tabela">
      <Table rotulo="Obras em tabela">
        <TableHeader>
          <TableRow>
            <TableHead>Obra</TableHead>
            <TableHead className="text-right">Abriram</TableHead>
            <TableHead className="text-right">Começaram</TableHead>
            <TableHead className="text-right">Metade</TableHead>
            <TableHead className="text-right">Terminaram</TableHead>
            <TableHead className="text-right">Taxa de fim (de quem abriu)</TableHead>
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
              <TableCell className="text-right tabular-nums">{pct(o.terminaram, o.abriram)}</TableCell>
              <TableCell className="text-right tabular-nums">{fmt.format(o.ouviram)}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TabelaEquivalente>
  )
}

export function TabelaEquivalente({ rotulo, children }: { rotulo: string; children: React.ReactNode }) {
  return (
    <details className={`group/tab ${DETALHES_SUAVE}`}>
      <summary className="inline-flex h-11 cursor-pointer list-none items-center gap-2 text-ui underline underline-offset-4 [&::-webkit-details-marker]:hidden">
        Ver em tabela
        <span className="sr-only">: {rotulo}</span>
      </summary>
      <div className="mt-2 overflow-x-auto">{children}</div>
    </details>
  )
}

/** Estado vazio com a próxima ação (HEU-11): ver um período maior ou divulgar uma obra. */
export function SemLeitoras({ periodo }: { periodo: PeriodoLeitoras }) {
  return (
    <div data-slot="sem-leitoras" className="flex flex-col items-center gap-5 py-10 text-center">
      <Ilustracao nome="vazio" alt="" admin className="w-56" />
      <p className="max-w-[32ch] font-serif text-obra">
        {periodo === "hoje" ? "Ninguém passou por aqui hoje ainda." : "Ainda não há leituras neste período."}
      </p>
      {/* Única ação primária da tela vazia (PAR-03). */}
      {periodo === "30d" ? (
        <BotaoLink href="/admin/conexoes#divulgar">Divulgar uma obra</BotaoLink>
      ) : (
        <BotaoLink href={`/admin/leitoras?periodo=${periodo === "hoje" ? "7d" : "30d"}`}>
          {periodo === "hoje" ? "Ver os últimos 7 dias" : "Ver os últimos 30 dias"}
        </BotaoLink>
      )}
    </div>
  )
}

export interface ContaResumo {
  id: string
  nome: string | null
  email: string
  desde: string
}

/*
 * Contas (antes Site → Cadastros; pedido do E4): quem criou conta no site,
 * só consulta. A lista fica fechada em "Ver em tabela" (pode ser longa) e o
 * aviso sobre quem lê sem conta mora aqui, junto do que ele explica.
 */
export function ContasLeitoras({ contas }: { contas: readonly ContaResumo[] | null }) {
  return (
    <section id="contas" aria-labelledby="contas-titulo" data-slot="contas" className="flex scroll-mt-20 flex-col gap-3">
      <h2 id="contas-titulo" className="font-serif text-obra font-bold">
        Contas no site
      </h2>
      {contas === null ? (
        <p role="alert" className="text-ui">
          Não deu para carregar as contas agora. Recarregue a página em instantes.
        </p>
      ) : contas.length === 0 ? (
        <p className="max-w-[60ch] text-ui">Ninguém criou conta ainda. Quando alguém criar, aparece aqui.</p>
      ) : (
        <>
          <p className="max-w-[60ch] text-ui">
            {fmt.format(contas.length)} {contas.length === 1 ? "pessoa criou conta" : "pessoas criaram conta"}, da mais
            recente à mais antiga. Aqui só se consulta.
          </p>
          <TabelaEquivalente rotulo="Contas">
            <Table rotulo="Contas">
              <TableHeader>
                <TableRow>
                  <TableHead>Nome</TableHead>
                  <TableHead>E-mail</TableHead>
                  <TableHead>Desde</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {contas.map((c) => (
                  <TableRow key={c.id}>
                    <TableCell>{c.nome ?? "Sem nome"}</TableCell>
                    <TableCell className="break-all">{c.email}</TableCell>
                    <TableCell className="whitespace-nowrap">{dataCurta(c.desde)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TabelaEquivalente>
        </>
      )}
      <AvisoSemConta />
    </section>
  )
}

/** Estado de erro com saída (HEU-11): tentar de novo ou voltar ao painel. */
export function ErroLeitoras({ onTentar }: { onTentar?: () => void }) {
  return (
    <div role="alert" data-slot="erro-leitoras" className="flex flex-col items-start gap-4">
      <p className="max-w-[40ch] font-serif text-obra">Os números das leitoras não carregaram agora.</p>
      <p className="max-w-[56ch] text-ui">Os textos continuam no ar; só esta tela não conseguiu ler os dados. Tente de novo em instantes.</p>
      <div className="flex flex-wrap gap-3">
        {onTentar && (
          <Button onClick={onTentar}>Tentar de novo</Button>
        )}
        <BotaoLink href="/admin" variant="secundaria">
          Voltar ao painel
        </BotaoLink>
      </div>
    </div>
  )
}

/*
 * Esqueletos nas proporções reais (HEU-11), medidas em 390 e 1440 com
 * scripts/r6/e5-r2-blocos.mjs: cabeçalho 113/79px, taxas 196/204px,
 * obras: título, resposta + ações, e as linhas dos medidores.
 */
export function EsqueletoLeitoras({ className }: { className?: string }) {
  return (
    <SkeletonContainer aria-label="Carregando as leitoras" className={cn("flex flex-col gap-8 md:gap-12", className)}>
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <Skeleton className="h-13 w-44 rounded-md md:h-20 md:w-72" />
        <Skeleton className="h-11 w-64 rounded-full" />
      </div>
      <div className="flex flex-col gap-0.5">
        {Array.from({ length: 3 }, (_, i) => (
          <Skeleton key={i} className="h-16 w-full rounded-md md:h-17" />
        ))}
      </div>
      <div className="flex flex-col gap-4 md:gap-6">
        <Skeleton className="h-8 w-72 max-w-full rounded-md" />
        <div className="flex flex-col gap-3">
          <Skeleton className="h-6 w-full max-w-md rounded-full" />
          <Skeleton className="h-12 w-72 max-w-full rounded-full" />
        </div>
        <Skeleton className="h-11 w-full rounded-md" />
        <div className="flex flex-col gap-2">
          <Skeleton className="h-6 w-40 rounded-full" />
          {Array.from({ length: 4 }, (_, i) => (
            <Skeleton key={i} className="h-20 w-full rounded-md md:h-16" />
          ))}
        </div>
      </div>
    </SkeletonContainer>
  )
}

/* Detalhe de uma obra: cabeçalho 202/169px, funil 334/320px e "onde param". */
export function EsqueletoOndeParam({ className }: { className?: string }) {
  return (
    <SkeletonContainer aria-label="Carregando onde as leitoras param" className={cn("flex flex-col gap-8 md:gap-12", className)}>
      <div className="flex flex-col gap-4">
        <div className="flex flex-col gap-1">
          <Skeleton className="h-13 w-60 max-w-full rounded-md md:h-20 md:w-[28rem]" />
          <Skeleton className="h-5 w-64 max-w-full rounded-full" />
        </div>
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <Skeleton className="h-11 w-64 rounded-full" />
          <Skeleton className="h-12 w-44 rounded-full" />
        </div>
      </div>
      <div className="flex flex-col gap-3">
        <Skeleton className="h-8 w-56 rounded-md" />
        <Skeleton className="h-11 w-full max-w-md rounded-md md:h-6" />
        <div className="flex flex-col">
          {Array.from({ length: 5 }, (_, i) => (
            <Skeleton key={i} className="mb-px h-12 w-full rounded-md" />
          ))}
        </div>
      </div>
      <div className="flex flex-col gap-3">
        <Skeleton className="h-8 w-40 rounded-md" />
        <Skeleton className="h-11 w-full max-w-md rounded-md md:h-6" />
        {Array.from({ length: 3 }, (_, i) => (
          <Skeleton key={i} className="h-48 w-full rounded-md md:h-36" />
        ))}
      </div>
    </SkeletonContainer>
  )
}
