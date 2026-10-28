/*
 * Home do Korú no modelo da biblioteca do switch-lit (P1: HOME-01, HOME-02).
 * Primeira dobra: "Korú" e o carrossel de obras (Livro, cada conto, Mundo),
 * cada slide com título, linha curta, "Ler" e "Ouvir" (components/home/hero). Abaixo: Bíblia, Personagens, Contos e Livro, cada um num carrossel de cards.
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
import { ComecePorAqui, Hero } from "@/components/home"
import { SecoesDaHome } from "@/components/home/secoes"
import { getSiteContent } from "@/lib/site-content"
import { CorpoAdiado } from "@/components/ui/corpo-adiado"

export const metadata: Metadata = {
  title: { absolute: "Korú" },
  description: "Um mundo cuja física é baseada em memória. O livro, os contos e o mundo de Korú.",
}

export default async function HomePage() {
  const catalogo = await getCatalogo()
  const noAr = new Set(catalogo.filter((o) => o.estado === "no_ar").map((o) => o.slug))
  const publicada = (o: Obra) => o.tipo === "mundo" || noAr.has(o.slug)

  const conteudo = await getSiteContent()
  const primeira = CATALOGO.livro[0]

  return (
    <div className="pb-24 md:pb-40">
      <Hero
        primeira={primeira}
        contos={CATALOGO.contos.filter(publicada)}
        mundo={publicada(MUNDO) ? MUNDO : null}
      />
      {/* PERF-02: seções abaixo da dobra num boundary próprio; o hero vai no HTML inicial. */}
      <CorpoAdiado fallback={null}>
        <ComecePorAqui />
        <SecoesDaHome
          biblia={CATALOGO.biblia.filter(publicada)}
          contos={CATALOGO.contos.filter(publicada)}
          livro={CATALOGO.livro.filter(publicada)}
          conteudo={conteudo}
        />
      </CorpoAdiado>
    </div>
  )
}
