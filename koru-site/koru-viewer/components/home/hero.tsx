/*
 * Primeira dobra da home (R6: HIE-01/03, FLX-01, PAR-01).
 * Responde, sem rolar, "onde estou, o que é isto, o que faço agora":
 * - h1 "Korú" e a frase do mundo (o que é). TIP-01/HIE-01: o h1 usa
 *   text-leitura-titulo, o mesmo degrau do título do passo 1 (Bíblia do
 *   Mundo); saíram os 48/68/160px só da home (text-section, text-hero);
 * - "Continuar de onde parei", só para quem tem leitura salva (retomar.tsx);
 * - o caminho de leitura na ordem da autora: 1. Bíblia do Mundo (a ação
 *   primária, "Começar pela Bíblia"), 2. Contos, 3. Livro em andamento
 *   (comece-por-aqui.tsx).
 * Saiu o carrossel de 4 slides (escondia contos e livro atrás de setas e
 * misturava a ordem) e o atalho "Ir direto ao Livro" (pulava a Bíblia).
 *
 * A apresentação mora em hero-vista.tsx (com story); aqui fica só a busca de dados.
 * Server Component: resolve a faixa de áudio, a imagem de "Abertura da home"
 * (slot-inicio, IDV-06), o banner do topo (slot-banner-home; sem imagem,
 * a capa gerada) e o estado do livro no catálogo.
 * Assinatura mantida para o editor ao vivo do admin (primeira, contos, mundo,
 * frase, editor); `livro` é opcional (sem ele, conta o catálogo estático).
 */

import type { Obra, ObraPublicavel } from "@/lib/contracts"
import { CATALOGO, MUNDO } from "@/lib/navigation"
import { obterFaixa } from "@/lib/audio/faixa"
import { getImagem } from "@/lib/data/images"
import type { OfertaAudio } from "@/components/audio/audio-store"
import { GrafismoDoppler } from "@/components/koru/grafismo-doppler"
import { Imagem } from "@/components/ui/imagem"

import { dataDoProximo, type PassoLivro } from "./comece-por-aqui"
import { HeroVista } from "./hero-vista"
import { tituloCurto } from "./rotulos"

interface HeroProps {
  /** Obra de entrada do livro (capítulo 1). */
  primeira: Obra
  /** Contos publicados, na ordem de leitura. */
  contos: readonly Obra[]
  /** O Mundo (entrada da Bíblia), se publicado. */
  mundo: Obra | null
  /** Capítulos do livro com o estado editorial (no ar, agendado…). */
  livro?: readonly ObraPublicavel[]
  /** Frase do Mundo. */
  frase?: string
  /** Editor ao vivo do admin: sem "Continuar". */
  editor?: boolean
}

async function ofertaDe(obra: Obra | undefined): Promise<OfertaAudio | null> {
  if (!obra) return null
  const faixa = await obterFaixa(obra).catch(() => null)
  if (!faixa) return null
  return { faixa, obra: { slug: obra.slug, titulo: obra.titulo, href: obra.href }, proxima: null, anterior: null }
}

function passoDoLivro(livro: readonly ObraPublicavel[] | undefined, primeira: Obra): PassoLivro {
  const lista: readonly ObraPublicavel[] =
    livro ?? CATALOGO.livro.map((o) => ({ ...o, estado: "no_ar" as const, publicarEm: null }))
  const noAr = lista.filter((o) => o.estado === "no_ar")
  const agendado = lista
    .filter((o) => o.estado === "agendado" && o.publicarEm)
    .sort((a, b) => Date.parse(a.publicarEm!) - Date.parse(b.publicarEm!))[0]
  const primeiro = noAr[0] ?? (livro ? null : primeira)
  return {
    noAr: noAr.length,
    total: lista.length,
    primeiro: primeiro ? { href: primeiro.href, titulo: primeiro.titulo } : null,
    proximo: agendado
      ? {
          titulo: agendado.tipo === "epilogo" ? "o epílogo" : `capítulo ${Number(agendado.slug.split("/")[1])}`,
          quando: dataDoProximo(agendado.publicarEm!),
        }
      : null,
  }
}

export async function Hero({ primeira, contos, mundo, livro, frase = "Um mundo cuja física é feita de memória.", editor = false }: HeroProps) {
  const manifesto = CATALOGO.biblia.find((o) => o.slug === "biblia/manifesto")
  const [oferta, imagemInicio, imagemBanner] = await Promise.all([
    ofertaDe(manifesto),
    getImagem("slot-inicio", "home"),
    getImagem("slot-banner-home", "home"),
  ])
  const conto = contos[0] ?? null
  const bibliaHref = (mundo ?? MUNDO).href

  return (
    <HeroVista
      frase={frase}
      editor={editor}
      banner={
        imagemBanner ? (
          <Imagem src={imagemBanner.url} alt={imagemBanner.alt} fill sizes="(min-width: 1280px) 1240px, 100vw" className="object-cover" priority />
        ) : (
          <GrafismoDoppler chave="mundo" ajuste="cobrir" proporcao={{ base: 0.75, lg: 2 }} prioridade />
        )
      }
      comece={{
        bibliaHref,
        primeiroConto: conto ? { href: conto.href, nome: tituloCurto(conto) } : null,
        totalContos: contos.length,
        livro: passoDoLivro(livro, primeira),
        oferta,
        ilustracaoDescrita: Boolean(imagemInicio?.alt),
        ilustracao: imagemInicio ? (
          <Imagem
            src={imagemInicio.url}
            alt={imagemInicio.alt}
            fill
            sizes="(min-width: 1024px) 33vw, 100vw"
            className="object-cover"
            priority
          />
        ) : (
          <GrafismoDoppler chave="mundo" ajuste="cobrir" proporcao={{ base: 2.4, lg: 1 }} prioridade />
        ),
      }}
    />
  )
}
