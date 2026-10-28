/*
 * Home do Korú no modelo da biblioteca do switch-lit (P1: HOME-01, HOME-02).
 * Primeira dobra: "Korú" e o carrossel de obras (Livro, cada conto, Mundo),
 * cada slide com título, linha curta, "Ler" e "Ouvir" (components/home/hero). Abaixo: "Comece por aqui" e o índice com uma linha por obra.
 * A cor de cada obra vem de lib/characters.ts (via o catálogo); o estado
 * editorial, de getCatalogo() (contrato da P6): só entra o que está no ar.
 *
 * A home mora no grupo (viewer) (P8): o link de pular, o cabeçalho, o
 * <main id="conteudo">, o rodapé, o áudio e a medição vêm do layout do
 * leitor, sem duplicação. O fade de entrada vem do template do grupo.
 */

import type { Metadata } from "next"

import type { Obra } from "@/lib/contracts"
import { CATALOGO, MUNDO } from "@/lib/navigation"
import { getCatalogo } from "@/lib/data/catalog"
import { ComecePorAqui, Hero, Indice } from "@/components/home"

export const metadata: Metadata = {
  title: { absolute: "Korú" },
  description: "Um mundo cuja física é baseada em memória. O livro, os contos e o mundo de Korú.",
}

/** Obras do "Comece por aqui", em ordem de leitura (Mundo já está no índice e no cabeçalho). */
const COMECE = ["livro/01", "contos/amara", "contos/oruku", "contos/temiku"] as const

export default async function HomePage() {
  const catalogo = await getCatalogo()
  const noAr = new Set(catalogo.filter((o) => o.estado === "no_ar").map((o) => o.slug))
  const publicada = (o: Obra) => o.tipo === "mundo" || noAr.has(o.slug)

  const primeira = CATALOGO.livro[0]
  const todas: Obra[] = [...CATALOGO.livro, ...CATALOGO.contos, MUNDO]
  const comece = COMECE.map((slug) => todas.find((o) => o.slug === slug)).filter(
    (o): o is Obra => Boolean(o && publicada(o))
  )
  const indice: Obra[] = [primeira, ...CATALOGO.contos, MUNDO].filter(publicada)

  return (
    <div className="pb-24 md:pb-40">
      <Hero
        primeira={primeira}
        contos={CATALOGO.contos.filter(publicada)}
        mundo={publicada(MUNDO) ? MUNDO : null}
      />
      <ComecePorAqui obras={comece} />
      <div className="mt-20 md:mt-32">
        <Indice obras={indice} />
      </div>
    </div>
  )
}
