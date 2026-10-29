/*
 * Primeira dobra da home, fiel ao frame aprovado no Figma "Home · Carrossel
 * por obra (nav nova)" (NIqrlNgrPYfFQeNfPvuDJO, node 55:150):
 * - "Korú" em display/marca e, abaixo, "Um mundo cuja física é feita de
 *   memória." em serifa grande, tudo à esquerda;
 * - carrossel de 4 slides, um por obra: 01 Mundo (as regras), 02 Bíblia,
 *   03 Contos, 04 Livro. Cada slide é um card com borda fina: texto à
 *   esquerda (rótulo, título, descrição, botão preto e, no Mundo, "Ouvir as
 *   regras" no mini-player) e o grafismo Doppler da obra na metade direita.
 * Sem vídeo, sem altura de tela cheia, sem modal, sem autoplay.
 *
 * Server Component: resolve a faixa (lib/audio/faixa.ts); o trilho e os
 * controles ficam em hero-carrossel.tsx (cliente).
 */

import type { Obra } from "@/lib/contracts"
import { CATALOGO } from "@/lib/navigation"
import { obterFaixa } from "@/lib/audio/faixa"
import { getImagem } from "@/lib/data/images"
import type { OfertaAudio } from "@/components/audio/audio-store"

import { HeroCarrossel, type SlideHero } from "./hero-carrossel"

interface HeroProps {
  /** Obra de entrada (capítulo 1): destino de "Começar a ler" e do áudio do Livro. */
  primeira: Obra
  /** Contos publicados, na ordem de leitura. */
  contos: readonly Obra[]
  /** O Mundo, se publicado. */
  mundo: Obra | null
  /** Frase do Mundo. */
  frase?: string
}

async function ofertaDe(obra: Obra | undefined): Promise<OfertaAudio | null> {
  if (!obra) return null
  const faixa = await obterFaixa(obra).catch(() => null)
  if (!faixa) return null
  return { faixa, obra: { slug: obra.slug, titulo: obra.titulo, href: obra.href }, proxima: null, anterior: null }
}

export async function Hero({ primeira, contos, mundo, frase = "Um mundo cuja física é feita de memória." }: HeroProps) {
  const manifesto = CATALOGO.biblia.find((o) => o.slug === "biblia/manifesto")
  const [oferta, imagemInicio] = await Promise.all([ofertaDe(manifesto), getImagem("slot-inicio", "home")])
  const parte0 = CATALOGO.biblia.find((o) => o.slug === "biblia/parte-00")
  const conto0 = contos.find((o) => o.slug === "contos/temiku") ?? contos[0]

  const slides: SlideHero[] = []
  if (mundo) {
    slides.push({
      chave: "mundo",
      rotulo: "01 · Mundo",
      titulo: "As regras",
      descricao: "Os treze acordos com o mundo, e o que acontece quando um deles se quebra.",
      href: mundo.href,
      cta: "Começar pelo Mundo",
      continuar: null,
      oferta,
      rotuloOuvir: "Ouvir as regras",
    })
  }
  slides.push(
    {
      chave: "biblia/parte-00",
      rotulo: "02 · Bíblia",
      titulo: "A Bíblia de Korú",
      descricao: "Partes 00 a 08: a língua, a física, a geografia, o ciclo da memória e as seis eras.",
      href: parte0?.href ?? "/biblia/parte-00",
      cta: "Ler",
      continuar: null,
      oferta: null,
      rotuloOuvir: null,
    },
    {
      chave: conto0?.slug ?? "contos/temiku",
      rotulo: "03 · Contos",
      titulo: "Nove personagens",
      descricao: "Um conto para cada um deles, escrito do lugar onde a memória pesa.",
      href: conto0?.href ?? "/contos/temiku",
      cta: "Ler",
      continuar: null,
      oferta: null,
      rotuloOuvir: null,
    },
    {
      chave: primeira.slug,
      rotulo: "04 · Livro",
      titulo: "A História de Temiku",
      descricao: "Doze capítulos e um epílogo.",
      href: primeira.href,
      cta: "Começar a ler",
      continuar: primeira,
      oferta: null,
      rotuloOuvir: null,
    }
  )

  /* IDV-06: a imagem de "Abertura da home" (slot-inicio) entra no 1º slide; sem ela, o grafismo. */
  if (imagemInicio && slides[0]) slides[0] = { ...slides[0], imagem: imagemInicio }

  return (
    <section
      aria-labelledby="hero-titulo"
      className="site-container flex flex-col items-start pt-10 pb-12 text-left md:pt-24 md:pb-16"
    >
      <h1 id="hero-titulo" className="font-display text-hero font-extrabold">
        Korú
      </h1>
      <p className="mt-2 max-w-[24ch] text-balance font-serif text-[1.625rem] font-medium leading-[1.1] md:mt-3 md:max-w-none md:text-title">
        {frase}
      </p>
      <HeroCarrossel slides={slides} />
    </section>
  )
}
