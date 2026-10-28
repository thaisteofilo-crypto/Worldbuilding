/*
 * Primeira dobra da home (HOME-01), fiel ao frame aprovado no Figma
 * "Capa · Identidade switch-lit" (NIqrlNgrPYfFQeNfPvuDJO, node 21:153):
 * - "Korú" em display/marca (Bricolage Grotesque 800, caixa normal, 160/140);
 * - a frase em Newsreader Medium (titulo/obra-mobile, 38/36);
 * - "Começar a ler" (pílula preta, a única ação primária; com progresso vira
 *   "Continuar: [título]", ver continuar.tsx) e "Ouvir o capítulo I →"
 *   (contorno), que leva ao capítulo 1, onde mora o player;
 * - abaixo, o "Espaço para imagem · Akwu" (tracejado sobre mist-100), que a
 *   autora troca pelo admin (slot `slot-inicio`). Nada de grafismo aqui.
 * Sem vídeo, sem altura de tela cheia, sem modal.
 */

import Link from "next/link"

import type { Obra } from "@/lib/contracts"
import { Button } from "@/components/ui/button"
import { IlustracaoSlot } from "@/components/koru/ilustracao-slot"

import { Continuar } from "./continuar"

interface HeroProps {
  /** Obra de entrada (capítulo 1): destino de "Começar a ler" e de "Ouvir o capítulo I". */
  primeira: Obra
  /** Frase única abaixo do título. */
  frase?: string
}

export function Hero({ primeira, frase = "Um mundo cuja física é feita de memória." }: HeroProps) {
  return (
    <section
      aria-labelledby="hero-titulo"
      className="site-container flex flex-col items-center pt-12 pb-12 text-center md:pt-24 md:pb-16"
    >
      <h1 id="hero-titulo" className="font-display text-hero font-extrabold">
        Korú
      </h1>
      <p className="mt-5 max-w-[760px] text-balance font-serif text-[1.75rem] font-medium leading-[1.05] md:mt-7 md:text-title">
        {frase}
      </p>
      <div className="mt-6 flex flex-wrap items-center justify-center gap-4 md:mt-7">
        {/* Figma (Botão Primário 21:16): bloco ink, raio 6, h48. */}
        <Continuar padrao={primeira} className="rounded-sm" />
        <Button asChild variant="secundaria" className="bg-paper px-[29px] shadow-pill hover:bg-mist-100">
          <Link href={primeira.href} data-acao="ouvir">
            Ouvir o capítulo I
            <span aria-hidden="true">→</span>
          </Link>
        </Button>
      </div>
      <IlustracaoSlot
        nome="inicio"
        alt="Imagem de abertura de Korú"
        prioridade
        proporcao={1200 / 560}
        espaco="Espaço para imagem · Akwu (assinatura)"
        className="mt-12 max-w-[1200px] md:mt-16"
      />
    </section>
  )
}
