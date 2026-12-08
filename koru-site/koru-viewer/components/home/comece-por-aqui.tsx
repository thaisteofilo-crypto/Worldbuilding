/*
 * "Comece por aqui": o caminho de leitura da home, na ordem em que a autora
 * lança (R6, FLX-01): 1. Bíblia do Mundo, 2. Contos, 3. Livro (em andamento).
 *
 * Hierarquia (HIE-01/02/03):
 * - o passo 1 é o ponto focal: o maior card, primeiro na ordem de leitura e
 *   do DOM, com a única pílula preta da tela ("Começar pela Bíblia");
 * - os passos 2 e 3 são cards menores ao lado (desktop) ou abaixo (celular),
 *   com ação secundária;
 * - 3 níveis de ênfase (faixas de tamanho na 1ª dobra): o título do passo 1
 *   (text-leitura-titulo, o mesmo degrau do h1 "Korú"); os títulos dos
 *   passos 2 e 3 (text-leitura-sub, subordinados) com o texto de apoio
 *   (text-leitura-lede); e a faixa de interface (rótulo do passo, ações e
 *   "Próximo", text-ui). O rótulo "1 · Comece por aqui" fica em text-ui
 *   negrito, sem caixa alta: um 4º tamanho (text-leitura-rotulo) na dobra
 *   abriria um 4º nível;
 * - o conteúdo dos cards começa no topo (sem centralizar na vertical): o
 *   rótulo e o título do passo 1 ficam na mesma linha dos passos 2 e 3, à
 *   esquerda, e são lidos primeiro;
 * - cada card agrupa rótulo, título, frase e ação (vão interno ≤ metade do
 *   vão entre cards).
 * Com leitura salva, a faixa "Continuar" (retomar.tsx) vira a primária e a
 * pílula do passo 1 passa a secundária (group-data-[retomada]/home).
 *
 * Livro (FLX-01): mostra só o que o catálogo sabe (capítulos no ar e, se a
 * autora agendou, a data do próximo). Nada de data inventada.
 * Server Component: o único JS de cliente é o "Ouvir" (só baixa quando há faixa).
 */

import type { OfertaAudio } from "@/components/audio/audio-store"
import { BotaoLink } from "@/components/ui/botao-link"
import { cn } from "@/lib/utils"

import { OuvirObra } from "./ouvir-obra"

export interface PassoLivro {
  /** Capítulos e epílogo no ar. */
  noAr: number
  total: number
  /** Primeiro capítulo no ar (destino de "Ler o capítulo 1"); null se nenhum. */
  primeiro: { href: string; titulo: string } | null
  /** Próximo capítulo agendado pela autora, com a data. */
  proximo: { titulo: string; quando: string } | null
}

export interface ComecePorAquiProps {
  /** Entrada da Bíblia do Mundo. */
  bibliaHref: string
  /** Primeiro conto no ar (na ordem de leitura). */
  primeiroConto: { href: string; nome: string } | null
  totalContos: number
  livro: PassoLivro
  /** Faixa "Ouvir as regras", se publicada. */
  oferta?: OfertaAudio | null
  /** Ilustração do passo 1 (imagem de "Abertura da home" ou grafismo), montada no servidor. */
  ilustracao: React.ReactNode
  ilustracaoDescrita?: boolean
  className?: string
}

/* Rótulos curtos: altura e entrelinha do botão padrão (centro óptico ≤ 1px, UI-01). */
const CLASSES_ACAO = "max-w-full"

/** Primária que vira secundária quando há "Continuar" na tela (1 pílula preta por viewport). */
const PRIMARIA_CEDE = cn(
  "group-data-[retomada]/home:border-ink group-data-[retomada]/home:bg-mist-100 group-data-[retomada]/home:text-ink",
  "group-data-[retomada]/home:hover:translate-y-0 group-data-[retomada]/home:hover:bg-mist-200"
)

const DATA = new Intl.DateTimeFormat("pt-BR", { day: "numeric", month: "long", timeZone: "America/Sao_Paulo" })

export function dataDoProximo(iso: string): string {
  const t = Date.parse(iso)
  return Number.isNaN(t) ? "" : DATA.format(new Date(t))
}

function Rotulo({ n, children }: { n: number; children: React.ReactNode }) {
  return (
    <p className="font-sans text-ui font-bold">
      <span className="tabular-nums">{n}</span>
      <span aria-hidden="true"> · </span>
      <span className="sr-only">: </span>
      {children}
    </p>
  )
}

export function ComecePorAqui({
  bibliaHref,
  primeiroConto,
  totalContos,
  livro,
  oferta = null,
  ilustracao,
  ilustracaoDescrita = false,
  abaixoDaBiblia,
  className,
}: ComecePorAquiProps & { abaixoDaBiblia?: React.ReactNode }) {
  const livroAndamento = livro.noAr < livro.total
  return (
    <section aria-labelledby="comece-titulo" className={cn("w-full", className)}>
      <h2 id="comece-titulo" className="sr-only">
        Comece por aqui: a ordem de leitura
      </h2>
      {/* HIE-02: 32px entre os passos; dentro de cada card, 12px entre rótulo, título, frase e ações (razão ≥ 2). */}
      <ol className="grid gap-8 lg:grid-cols-3 lg:grid-rows-[auto_auto]">
        {/* 1 · Bíblia do Mundo: o ponto focal */}
        <li
          data-passo="biblia"
          className="relative flex flex-col overflow-hidden rounded-md border border-ink bg-paper lg:col-span-2 lg:row-span-2 lg:min-h-[440px] lg:flex-row"
        >
          {/* Telas baixas (altura ≤ 600px, ex. 320×568): vãos menores e sem a frase, para a ação caber na 1ª dobra. */}
          <div className="flex flex-col items-start gap-3 p-6 md:px-10 md:pb-10 md:pt-8 lg:w-1/2 [@media(max-height:600px)]:gap-2 [@media(max-height:600px)]:p-5">
            <Rotulo n={1}>Comece por aqui</Rotulo>
            <h3 className="text-balance font-display text-leitura-titulo leading-[1.05] font-light [@media(max-height:600px)]:text-leitura-secao">Bíblia do Mundo</h3>
            <p className="max-w-[40ch] text-pretty font-serif text-ui [@media(max-height:600px)]:hidden">
              Como Korú funciona: a física da memória, os lugares, as criaturas e os treze acordos com o mundo.
            </p>
            <div className="flex flex-wrap items-center gap-3">
              <BotaoLink href={bibliaHref} data-acao="ler" variant="primaria" className={cn(CLASSES_ACAO, PRIMARIA_CEDE)}>
                Começar pela Bíblia
              </BotaoLink>
              {oferta && <OuvirObra oferta={oferta} rotulo="Ouvir as regras" />}
            </div>
          </div>
          <div
            data-slot="ilustracao"
            data-nome="inicio"
            aria-hidden={ilustracaoDescrita ? undefined : true}
            className="relative aspect-[2.4] w-full bg-mist-100 lg:absolute lg:inset-y-0 lg:right-0 lg:aspect-auto lg:w-1/2"
          >
            {ilustracao}
          </div>
        </li>

        {/* "Sua leitura" (Retomar) logo abaixo da Bíblia; some quando não há leitura salva (a faixa fica [hidden]). */}
        {abaixoDaBiblia && (
          <li data-slot="abaixo-da-biblia" className="list-none has-[>[data-slot=retomar][hidden]]:hidden lg:col-span-2 lg:row-start-3">
            {abaixoDaBiblia}
          </li>
        )}

        {/* 2 · Contos: o passo seguinte */}
        <li
          id="contos"
          data-passo="contos"
          className="flex scroll-mt-[calc(var(--header-h)+24px)] flex-col items-start gap-3 rounded-md border border-mist-200 bg-paper p-6 md:p-8"
        >
          <Rotulo n={2}>Em seguida</Rotulo>
          <h3 className="font-display text-leitura-sub font-light">Contos</h3>
          <p className="max-w-[40ch] text-pretty font-serif text-ui">
            {totalContos > 1 ? `${totalContos} personagens, um conto para cada.` : "Um conto por personagem."}{" "}
            {primeiroConto ? `Comece por ${primeiroConto.nome} e siga na ordem.` : "Os primeiros saem logo depois da Bíblia."}
          </p>
          {primeiroConto && (
            <BotaoLink href={primeiroConto.href} variant="secundaria" className={cn(CLASSES_ACAO, "mt-auto")}>
              Ler o primeiro conto
            </BotaoLink>
          )}
        </li>

        {/* 3 · Livro: publicação em andamento */}
        <li
          id="livro"
          data-passo="livro"
          className="flex scroll-mt-[calc(var(--header-h)+24px)] flex-col items-start gap-3 rounded-md border border-mist-200 bg-paper p-6 md:p-8"
        >
          <Rotulo n={3}>{livroAndamento ? "Em andamento" : "Depois dos contos"}</Rotulo>
          <h3 className="font-display text-leitura-sub font-light">A História de Temiku</h3>
          <p className="max-w-[40ch] text-pretty font-serif text-ui">
            {livro.noAr === 0
              ? "O livro sai capítulo a capítulo, depois dos contos."
              : livroAndamento
                ? `${livro.noAr} de ${livro.total} partes publicadas. Novos capítulos saem aos poucos.`
                : "Doze capítulos e um epílogo, todos publicados."}
          </p>
          {livro.proximo && livro.proximo.quando && (
            <p className="font-sans text-ui">
              Próximo: {livro.proximo.titulo}, em {livro.proximo.quando}.
            </p>
          )}
          {livro.primeiro && (
            <BotaoLink href={livro.primeiro.href} variant="secundaria" className={cn(CLASSES_ACAO, "mt-auto")}>
              Ler o capítulo 1
            </BotaoLink>
          )}
        </li>
      </ol>
    </section>
  )
}
