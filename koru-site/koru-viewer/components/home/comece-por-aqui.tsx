/*
 * "Comece por aqui" (HOME-02): 4 a 5 obras em cards de capa granulada.
 * Card no padrão switch-lit (05 §9.4): capa 2:3 de raio 6px, título em
 * serifa que acende de 400 para 700 no hover, bolinha e a forma da obra.
 * Sem sombra, sem borda, sem zoom: o único sinal de hover é o peso.
 */

import Link from "next/link"

import type { Obra } from "@/lib/contracts"
import { GrafismoDoppler } from "@/components/koru/grafismo-doppler"
import { CharacterDot } from "@/components/koru/character-dot"

import { Carrossel } from "./carrossel"
import { corDaBolinha, formaDe, tituloCurto } from "./rotulos"

interface ComecePorAquiProps {
  /** 4 a 5 obras em ordem de leitura. */
  obras: readonly Obra[]
}

export function ComecePorAqui({ obras }: ComecePorAquiProps) {
  if (obras.length === 0) return null
  return (
    <Carrossel titulo="Comece por aqui" idTitulo="comece-titulo">
      {obras.map((obra) => (
        <li
          key={obra.slug}
          className="shrink-0 snap-start basis-[78%] sm:basis-[calc((100%-10px)/2)] md:basis-[calc((100%-20px)/3)] lg:basis-[calc((100%-30px)/4)]"
        >
          <CardObra obra={obra} />
        </li>
      ))}
    </Carrossel>
  )
}

function CardObra({ obra }: { obra: Obra }) {
  const titulo = tituloCurto(obra)
  return (
    <Link href={obra.href} className="group block rounded-sm text-ink">
      <div className="relative aspect-square overflow-hidden rounded-sm bg-mist-100">
        <GrafismoDoppler chave={obra.slug} />
      </div>
      <h3 className="mt-2 font-serif text-obra">
        <span className="wght-reserve" data-text={titulo}>
          <span className="wght-hover">{titulo}</span>
        </span>
      </h3>
      <p className="mt-1 flex items-center gap-1.5 text-caption uppercase">
        <CharacterDot label={formaDe(obra)} cor={corDaBolinha(obra)} decorativa />
        <span>{formaDe(obra)}</span>
      </p>
    </Link>
  )
}
