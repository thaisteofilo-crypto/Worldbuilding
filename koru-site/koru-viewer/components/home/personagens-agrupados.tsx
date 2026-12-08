/*
 * Personagens da home em carrossel (mesmo trilho das seções Bíblia, Contos e
 * Livro: components/home/carrossel.tsx). As 9 fichas seguem a ordem em que
 * cada personagem aparece pela primeira vez no livro (ORDEM_DE_APARICAO); o
 * grupo do conto de cada ficha aparece como rótulo abaixo do nome.
 * Os dados (imagens, nomes) chegam prontos de secoes.tsx (servidor).
 */

import Link from "next/link"

import { CharacterDot } from "@/components/koru/character-dot"
import { GrafismoDoppler } from "@/components/koru/grafismo-doppler"
import { Imagem as Image } from "@/components/ui/imagem"

import { Carrossel } from "./carrossel"

export interface CardPersonagem {
  chave: string
  href: string
  nome: string
  cor: string
  imagem: { url: string; alt: string } | null
}

export const GRUPOS_PERSONAGEM = [
  { chave: "origem", rotulo: "Contos de origem", casa: /origem/i },
  { chave: "contexto", rotulo: "Contos de contexto", casa: /contexto/i },
  { chave: "especial", rotulo: "Conto especial", casa: /especial/i },
] as const

/** Ordem da 1ª aparição no livro: Temiku, Amara e Oruku (cap. 1), Kemdi (3), Beku e Obaru (4), Orike (6), Kairo (12), Temi (epílogo). */
const ORDEM_DE_APARICAO = ["temiku", "amara", "oruku", "kemdi", "beku", "obaru", "orike", "kairo", "temi"]
const posicao = (chave: string) => {
  const i = ORDEM_DE_APARICAO.indexOf(chave.replace("personagens/", ""))
  return i === -1 ? ORDEM_DE_APARICAO.length : i
}

export interface GrupoPersonagens {
  chave: string
  rotulo: string
  cards: readonly CardPersonagem[]
}

/**
 * O card dos carrosséis (home e /mundo, R8 M8-CAR-01/02): imagem ou grafismo
 * quadrado, nome (h3) e rótulo em caixa alta com a bolinha. Marcação única:
 * as seções da home (secoes.tsx), os personagens e os trilhos da /mundo
 * usam este componente, sem cópia.
 */
/** Largura do card no trilho (a mesma das classes basis do <li>). */
const TAMANHOS_CARD = "(min-width: 992px) 25vw, 78vw"

export function CardCarrossel({
  chave,
  href,
  titulo,
  rotulo,
  cor,
  rotuloBolinha,
  imagem,
  prioridade = false,
}: {
  chave: string
  href: string
  titulo: string
  /** Rótulo em caixa alta abaixo do nome (ex.: "Contos de origem", "Capítulo 01"). */
  rotulo: string
  /** Cor da bolinha (token). */
  cor: string
  /** Nome da bolinha (decorativa: não é lido). */
  rotuloBolinha: string
  imagem: { url: string; alt: string } | null
  /** 1º card na primeira dobra (PERF-01/02): imagem sem lazy, prioridade alta. */
  prioridade?: boolean
}) {
  return (
    <li className="shrink-0 snap-start basis-[78%] sm:basis-[calc((100%-10px)/2)] md:basis-[calc((100%-20px)/3)] lg:basis-[calc((100%-30px)/4)]">
      <Link href={href} className="group block rounded-sm text-ink">
        <div className="relative aspect-square overflow-hidden rounded-sm bg-mist-100">
          {imagem ? (
            <Image src={imagem.url} alt={imagem.alt} fill sizes={TAMANHOS_CARD} priority={prioridade} className="object-cover" />
          ) : (
            <GrafismoDoppler chave={chave} sizes={TAMANHOS_CARD} prioridade={prioridade} />
          )}
        </div>
        <h3 className="mt-2 font-serif text-obra">
          <span className="wght-reserve" data-text={titulo}>
            <span className="wght-hover">{titulo}</span>
          </span>
        </h3>
        <p className="mt-1 flex items-center gap-1.5 text-leitura-rotulo font-bold uppercase">
          <CharacterDot label={rotuloBolinha} cor={cor} decorativa />
          <span>{rotulo}</span>
        </p>
      </Link>
    </li>
  )
}

export function PersonagensAgrupados({
  grupos,
  rotulo,
  titulo,
  descricao,
  banner,
  id = "personagens",
  idTitulo = "secao-personagens",
  passo,
}: {
  grupos: readonly GrupoPersonagens[]
  rotulo?: string
  titulo: string
  descricao?: string
  /** Banner em bloco acima do título da seção. */
  banner?: React.ReactNode
  /** id do bloco (âncora) e do h2; a /mundo usa outros para não colidir com o sumário. */
  id?: string
  idTitulo?: string
  /** Avanço das setas (ver Carrossel); a /mundo usa "pagina". */
  passo?: "card" | "pagina"
}) {
  const cards = grupos
    .flatMap((g) => g.cards.map((c) => ({ ...c, grupo: g.rotulo })))
    .sort((a, b) => posicao(a.chave) - posicao(b.chave))
  if (cards.length === 0) return null
  return (
    <div id={id}>
      <Carrossel idTitulo={idTitulo} rotulo={rotulo} titulo={titulo} descricao={descricao} banner={banner} passo={passo}>
        {cards.map((c) => (
          <CardCarrossel key={c.chave} chave={c.chave} href={c.href} titulo={c.nome} rotulo={c.grupo} cor={c.cor} rotuloBolinha={c.nome} imagem={c.imagem} />
        ))}
      </Carrossel>
    </div>
  )
}
