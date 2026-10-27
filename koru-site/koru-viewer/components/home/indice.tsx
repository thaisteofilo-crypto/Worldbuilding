/*
 * Índice da biblioteca (HOME-02, 05 §9.5): uma linha por obra, na ordem do
 * catálogo (O Livro, os contos, Mundo). Cada linha é um único <a> do tamanho
 * da linha inteira; no hover o título acende para 700 e o fundo vira sage.
 * Abaixo de 768px a linha mostra só a bolinha, o título e o selo "lido";
 * a coluna "Forma" fica com display:none. Sem ordenação, sem números,
 * sem "carregar mais".
 *
 * É uma lista (não <table>): a linha inteira precisa ser um só link, e uma
 * linha de tabela não pode ser envolvida por <a>. O cabeçalho de colunas é
 * visual (aria-hidden); o nome acessível de cada link já diz título e forma.
 */

import Link from "next/link"

import type { Obra } from "@/lib/contracts"
import { CharacterDot } from "@/components/koru/character-dot"

import { corDaBolinha, formaDe, rotuloDaBolinha, tituloCurto } from "./rotulos"
import { SeloLido } from "./selo-lido"

export interface IndiceProps {
  obras: readonly Obra[]
  /** Slugs do catálogo já lidos (selo "lido"). */
  lidos?: readonly string[]
}

/** O Livro conta como lido quando o epílogo foi lido. */
function slugDeLeitura(obra: Obra): string {
  return obra.tipo === "capitulo" ? "livro/epilogo" : obra.slug
}

export function Indice({ obras, lidos = [] }: IndiceProps) {
  if (obras.length === 0) return null
  return (
    <section aria-labelledby="indice-titulo" className="site-container">
      <div className="grid grid-cols-[28px_minmax(0,1fr)_auto] items-end gap-x-3 border-b-2 border-ink pb-1.5 md:grid-cols-[40px_minmax(0,1fr)_minmax(0,16rem)_4rem]">
        <h2 id="indice-titulo" className="col-span-2 text-ui font-bold">
          Todas as histórias
        </h2>
        <span aria-hidden="true" className="hidden text-ui font-bold md:block">
          Forma
        </span>
      </div>
      <ul>
        {obras.map((obra) => {
          const titulo = obra.tipo === "capitulo" ? "O Livro" : tituloCurto(obra)
          const forma = obra.tipo === "capitulo" ? "Capítulos e epílogo" : formaDe(obra)
          const slugLido = slugDeLeitura(obra)
          return (
            <li key={obra.slug} className="border-b border-ink">
              <Link
                href={obra.href}
                className="group grid min-h-[56px] grid-cols-[28px_minmax(0,1fr)_auto] items-center gap-x-3 py-3.5 transition-colors duration-150 ease-[ease] hover:bg-mist-50 md:grid-cols-[40px_minmax(0,1fr)_minmax(0,16rem)_4rem]"
              >
                <span className="flex justify-center">
                  <CharacterDot label={rotuloDaBolinha(obra)} cor={corDaBolinha(obra)} decorativa />
                </span>
                <span className="font-serif text-obra">
                  <span className="wght-reserve" data-text={titulo}>
                    <span className="wght-hover">{titulo}</span>
                  </span>
                  <span className="sr-only">, {forma}</span>
                </span>
                <span aria-hidden="true" className="hidden text-ui md:block">
                  {forma}
                </span>
                <span className="flex justify-end pe-1">
                  <SeloLido slug={slugLido} lidoNoServidor={lidos.includes(slugLido)} />
                </span>
              </Link>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
