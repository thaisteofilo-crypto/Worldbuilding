/*
 * Home do Korú (R6: HIE-01..03, FLX-01, FLX-02, PAR-01).
 * Ordem da tela = ordem de importância = ordem do DOM:
 * 1. Primeira dobra (components/home/hero): "Korú", a frase do mundo, o
 *    "Continuar" (só com leitura salva) e o caminho de leitura na ordem da
 *    autora: Bíblia do Mundo (ação primária) → Contos → Livro em andamento.
 * 2. Personagens: as nove fichas, agrupadas pelo tipo do conto (1 toque
 *    até qualquer ficha).
 * 3. Convite do Substack, em posição secundária (só com link configurado:
 *    o endereço salvo em Admin → Conexões vence a variável de ambiente).
 * O estado editorial vem de getCatalogo(): só entra o que está no ar; o
 * livro mostra quantas partes já saíram e o próximo agendado, se houver.
 *
 * A home mora no grupo (viewer): link de pular, cabeçalho, <main>, rodapé,
 * áudio e medição vêm do layout do leitor.
 */

import type { Metadata } from "next"

import type { Obra } from "@/lib/contracts"
import { CATALOGO, MUNDO } from "@/lib/navigation"
import { getCatalogo } from "@/lib/data/catalog"
import { Hero } from "@/components/home"
import { SecoesDaHome } from "@/components/home/secoes"
import { getSiteContent } from "@/lib/site-content"
import { CorpoAdiado } from "@/components/ui/corpo-adiado"
import { ConviteSubstack, linkSubstack } from "@/components/ui/convite-substack"
import { lerLinksCanais } from "@/lib/social/canais"

export const metadata: Metadata = {
  title: { absolute: "Korú" },
  description: "Um mundo cuja física é baseada em memória. Comece pela Bíblia do Mundo, siga pelos contos e acompanhe o livro.",
}

export default async function HomePage() {
  const catalogo = await getCatalogo()
  const noAr = new Set(catalogo.filter((o) => o.estado === "no_ar").map((o) => o.slug))
  const publicada = (o: Obra) => o.tipo === "mundo" || noAr.has(o.slug)
  const livro = catalogo.filter((o) => o.slug.startsWith("livro/"))

  const [conteudo, canais] = await Promise.all([getSiteContent(), lerLinksCanais()])
  const contos = CATALOGO.contos.filter(publicada)

  return (
    <div className="pb-24 md:pb-40">
      <Hero primeira={CATALOGO.livro[0]} contos={contos} mundo={publicada(MUNDO) ? MUNDO : null} livro={livro} />
      {/* PERF-02: o que fica abaixo da dobra num boundary próprio; o hero vai no HTML inicial. */}
      <CorpoAdiado fallback={null}>
        <SecoesDaHome secoes={["personagens"]} biblia={[]} contos={[]} livro={[]} conteudo={conteudo} />
        <div className="site-container mt-16 md:mt-24">
          <ConviteSubstack href={linkSubstack(canais.substack)} />
        </div>
      </CorpoAdiado>
    </div>
  )
}
