/*
 * Primeira dobra da home (HOME-01), fiel ao frame aprovado no Figma
 * "Capa · Identidade switch-lit" (NIqrlNgrPYfFQeNfPvuDJO, node 21:153):
 * - "Korú" em display/marca (Bricolage Grotesque 800, caixa normal, 160/140);
 * - abaixo, um carrossel com um slide por obra (pedido da autora,
 *   2026-10-28): o Mundo (sempre primeiro), o Livro e cada conto. Cada slide repete a
 *   composição do frame: título da obra em Newsreader Medium
 *   (titulo/obra-mobile, 38/36), uma linha curta, "Ler"/"Começar a ler"
 *   (pílula preta, a única ação primária do slide) e "Ouvir" (contorno),
 *   que toca a faixa da obra no mini-player, sem sair da home;
 * - o espaço de imagem do slide: a imagem enviada pela autora (slot de
 *   abertura para o Livro, capa da obra para os contos, slot do Mundo) ou,
 *   sem imagem, o grafismo Doppler da obra cobrindo a área.
 * Sem vídeo, sem altura de tela cheia, sem modal, sem autoplay.
 *
 * Server Component: resolve aqui a faixa (lib/audio/faixa.ts), a imagem e a
 * linha curta de cada obra; o trilho e os controles ficam em
 * hero-carrossel.tsx (cliente).
 */

import type { Obra } from "@/lib/contracts"
import { CATALOGO } from "@/lib/navigation"
import { obterFaixa } from "@/lib/audio/faixa"
import { readMarkdownFresh } from "@/lib/content"
import { getImagem } from "@/lib/data/images"
import { prepararTexto } from "@/components/koru/content-utils"
import type { OfertaAudio } from "@/components/audio/audio-store"

import { HeroCarrossel, type SlideHero } from "./hero-carrossel"
import { corDaBolinha, formaDe, tituloCurto } from "./rotulos"

interface HeroProps {
  /** Obra de entrada (capítulo 1): destino de "Começar a ler" e do áudio do Livro. */
  primeira: Obra
  /** Contos publicados, na ordem de leitura. */
  contos: readonly Obra[]
  /** O Mundo (personagens, bíblia, galeria), se publicado. */
  mundo: Obra | null
  /** Frase do Mundo (antiga frase única do hero). */
  frase?: string
}

/** Primeiro parágrafo do texto, curto o bastante para uma linha de hero. */
function primeiraFrase(corpo: string): string | null {
  const paragrafo = corpo
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .find((p) => p && !/^[#>*\-_|!<]/.test(p))
  if (!paragrafo) return null
  const limpa = paragrafo.replace(/[*_`]/g, "")
  return limpa.length <= 90 ? limpa : null
}

async function linhaDe(obra: Obra): Promise<string | null> {
  if (!obra.caminho) return null
  try {
    const doc = await readMarkdownFresh(obra.caminho)
    const { corpo, epigrafe } = prepararTexto(doc.content)
    return epigrafe ? `${epigrafe.replace(/[.\s]+$/, "")}.` : primeiraFrase(corpo)
  } catch {
    return null
  }
}

async function ofertaDe(obra: Obra | undefined): Promise<OfertaAudio | null> {
  if (!obra) return null
  const faixa = await obterFaixa(obra).catch(() => null)
  if (!faixa) return null
  return { faixa, obra: { slug: obra.slug, titulo: obra.titulo, href: obra.href }, proxima: null, anterior: null }
}

export async function Hero({ primeira, contos, mundo, frase = "Um mundo cuja física é feita de memória." }: HeroProps) {
  const manifesto = CATALOGO.biblia.find((o) => o.slug === "biblia/manifesto")

  const livro: Promise<SlideHero> = Promise.all([
    linhaDe(primeira),
    ofertaDe(primeira),
    getImagem("slot-inicio", "home"),
  ]).then(([linha, oferta, imagem]) => ({
    chave: primeira.slug,
    titulo: "O Livro",
    linha: linha ?? "A história de Temiku.",
    forma: "O Livro",
    cor: corDaBolinha(primeira),
    href: primeira.href,
    continuar: primeira,
    oferta,
    rotuloOuvir: "Ouvir o capítulo I",
    imagem,
  }))

  const doContos: Promise<SlideHero>[] = contos.map(async (obra) => {
    const [linha, oferta, imagem] = await Promise.all([linhaDe(obra), ofertaDe(obra), getImagem(obra.slug, "capa")])
    const nome = tituloCurto(obra)
    return {
      chave: obra.slug,
      titulo: nome,
      linha,
      forma: formaDe(obra),
      cor: corDaBolinha(obra),
      href: obra.href,
      continuar: null,
      oferta,
      rotuloOuvir: `Ouvir ${nome}`,
      imagem,
    }
  })

  const doMundo: Promise<SlideHero>[] = mundo
    ? [
        Promise.all([ofertaDe(manifesto), getImagem("slot-mundo", "home")]).then(([oferta, imagem]) => ({
          chave: mundo.slug,
          titulo: "Mundo",
          linha: frase,
          forma: formaDe(mundo),
          cor: corDaBolinha(mundo),
          href: mundo.href,
          continuar: null,
          oferta,
          rotuloOuvir: "Ouvir o manifesto",
          imagem,
        })),
      ]
    : []

  const slides = await Promise.all([...doMundo, livro, ...doContos])

  return (
    <section
      aria-labelledby="hero-titulo"
      className="site-container flex flex-col items-start pt-12 pb-12 text-left md:pt-24 md:pb-16"
    >
      <h1 id="hero-titulo" className="font-display text-hero font-extrabold">
        Korú
      </h1>
      <HeroCarrossel slides={slides} />
    </section>
  )
}
