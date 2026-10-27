/*
 * Home do Korú no modelo da biblioteca do switch-lit (P1: HOME-01, HOME-02).
 * Primeira dobra: título, ilustração, uma frase e uma ação ("Ler" ou
 * "Continuar"). Abaixo: "Comece por aqui" e o índice com uma linha por obra.
 * A cor de cada obra vem de lib/characters.ts (via o catálogo); o estado
 * editorial, de getCatalogo() (contrato da P6): só entra o que está no ar.
 *
 * A home fica fora do grupo (viewer), então monta aqui a mesma moldura do
 * leitor: "Pular para o texto", cabeçalho, <main id="conteudo"> e rodapé.
 */

import type { Metadata } from "next"

import type { Obra } from "@/lib/contracts"
import { CATALOGO, MUNDO } from "@/lib/navigation"
import { getCatalogo } from "@/lib/data/catalog"
import { SiteHeader } from "@/components/nav/site-header"
import { SiteFooter } from "@/components/nav/site-footer"
import { AnalyticsRoot } from "@/lib/analytics/root"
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
    <>
      <a
        href="#conteudo"
        className="sr-only focus:not-sr-only focus:fixed focus:left-[max(18px,env(safe-area-inset-left))] focus:top-[max(10px,env(safe-area-inset-top))] focus:z-50 focus:inline-flex focus:h-11 focus:items-center focus:rounded-full focus:bg-ink focus:px-4 focus:text-ui focus:font-medium focus:text-paper"
      >
        Pular para o texto
      </a>
      <SiteHeader />
      <main id="conteudo" tabIndex={-1} className="page-fade pb-24 md:pb-40">
        <Hero primeira={primeira} />
        <ComecePorAqui obras={comece} />
        <div className="mt-20 md:mt-32">
          <Indice obras={indice} />
        </div>
      </main>
      <SiteFooter />
      <AnalyticsRoot />
    </>
  )
}
