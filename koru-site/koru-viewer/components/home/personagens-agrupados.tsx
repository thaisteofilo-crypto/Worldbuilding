/*
 * Personagens da home em carrossel (mesmo trilho das seções Bíblia, Contos e
 * Livro: components/home/carrossel.tsx). As 9 fichas seguem a ordem de
 * leitura dos contos, grupo a grupo (Contos de origem → Contos de contexto →
 * Conto especial); o grupo de cada ficha aparece como rótulo abaixo do nome,
 * no lugar dos subtítulos da antiga grade.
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

export interface GrupoPersonagens {
  chave: string
  rotulo: string
  cards: readonly CardPersonagem[]
}

export function PersonagensAgrupados({
  grupos,
  rotulo,
  titulo,
  descricao,
}: {
  grupos: readonly GrupoPersonagens[]
  rotulo: string
  titulo: string
  descricao?: string
}) {
  const cards = grupos.flatMap((g) => g.cards.map((c) => ({ ...c, grupo: g.rotulo })))
  if (cards.length === 0) return null
  return (
    <div id="personagens" className="mt-16 md:mt-24">
      <Carrossel idTitulo="secao-personagens" rotulo={rotulo} titulo={titulo} descricao={descricao}>
        {cards.map((c) => (
          <li
            key={c.chave}
            className="shrink-0 snap-start basis-[78%] sm:basis-[calc((100%-10px)/2)] md:basis-[calc((100%-20px)/3)] lg:basis-[calc((100%-30px)/4)]"
          >
            <Link href={c.href} className="group block rounded-sm text-ink">
              <div className="relative aspect-square overflow-hidden rounded-sm bg-mist-100">
                {c.imagem ? (
                  <Image src={c.imagem.url} alt={c.imagem.alt} fill sizes="(min-width: 992px) 25vw, 78vw" className="object-cover" />
                ) : (
                  <GrafismoDoppler chave={c.chave} />
                )}
              </div>
              <h3 className="mt-2 font-serif text-obra">
                <span className="wght-reserve" data-text={c.nome}>
                  <span className="wght-hover">{c.nome}</span>
                </span>
              </h3>
              <p className="mt-1 flex items-center gap-1.5 text-leitura-rotulo font-bold uppercase">
                <CharacterDot label={c.nome} cor={c.cor} decorativa />
                <span>{c.grupo}</span>
              </p>
            </Link>
          </li>
        ))}
      </Carrossel>
    </div>
  )
}
