/*
 * Rótulos da leitura (LEI-07, 05 §9.8).
 * - RotuloCapitulo: o h2 de cada seção do texto. Sans em caixa alta,
 *   sublinhado de 1px, bolinha da cor da obra; no desktop o numeral fica
 *   pendurado na margem esquerda, no mobile vem na linha ("I • A ESCUTA").
 *   Respiro de 150px antes de cada seção (LEI-06: 130–180px).
 * - RotuloObra: a linha curta acima do título ("CAPÍTULO II", "CONTO DE ORIGEM").
 */

import type { ReactNode } from "react"

import type { Obra } from "@/lib/contracts"
import { CharacterDot } from "@/components/koru/character-dot"
import { coresDoPersonagem } from "@/lib/characters"
import { extractText, romano, separarRotulo, slugify } from "@/components/koru/content-utils"

export function RotuloCapitulo({ children }: { children?: ReactNode }) {
  const texto = extractText(children).trim()
  const id = slugify(texto) || undefined
  const { numeral, texto: resto } = separarRotulo(texto)
  const pendurado = Boolean(numeral && resto)

  return (
    <h2
      id={id}
      className="relative mb-8 mt-[150px] font-sans text-caption font-bold uppercase leading-5 tracking-[0.14em] first:mt-0 lg:text-ui lg:leading-[1.1875rem] lg:tracking-[0.15em]"
    >
      {numeral && (
        <span
          className={
            pendurado
              ? "lg:absolute lg:right-full lg:top-0 lg:mr-6 lg:whitespace-nowrap lg:font-normal lg:tracking-[0.06em]"
              : "underline decoration-1 underline-offset-[5px]"
          }
        >
          {numeral}
          {pendurado && (
            <span aria-hidden="true" className="lg:hidden">
              {" • "}
            </span>
          )}
        </span>
      )}
      {(resto || !numeral) && (
        <span className="underline decoration-1 underline-offset-[5px]">{numeral ? resto : texto}</span>
      )}
      <CharacterDot
        label=""
        decorativa
        cor="var(--cor-obra, var(--color-paper))"
        className="ml-2 align-[-1px]"
      />
    </h2>
  )
}

/** Personagem dono da cor da obra (o livro é a história de Temiku). */
export function personagemDaObra(obra: Obra): string | null {
  if (obra.personagem) return obra.personagem
  if (obra.tipo === "capitulo" || obra.tipo === "epilogo") return "temiku"
  return null
}

/** Rótulo curto da obra, acima do título. */
export function rotuloDaObra(obra: Obra): string {
  switch (obra.tipo) {
    case "capitulo":
      return `Capítulo ${romano(obra.ordem + 1)}`
    case "epilogo":
      return "A história de Temiku"
    case "conto": {
      const partes = obra.titulo.split(" · ")
      return partes[1] ?? "Conto"
    }
    case "biblia":
    case "mundo":
      return "Bíblia"
    default:
      return obra.titulo
  }
}

export function RotuloObra({ obra }: { obra: Obra }) {
  const personagem = personagemDaObra(obra)
  const nome = personagem ? coresDoPersonagem(personagem)?.rotulo : null
  return (
    <p className="inline-flex items-center justify-center gap-2 font-sans text-caption font-bold uppercase tracking-[0.14em] lg:text-ui lg:tracking-[0.15em]">
      {personagem && nome && <CharacterDot label={nome} personagem={personagem} />}
      <span>{rotuloDaObra(obra)}</span>
    </p>
  )
}
