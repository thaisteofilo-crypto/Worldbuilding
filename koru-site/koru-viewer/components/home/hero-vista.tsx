/*
 * Primeira dobra da home, só a apresentação (R6: HIE-01/03, FLX-01, BP-02).
 * O Hero (hero.tsx, Server Component) resolve faixa de áudio, imagem e
 * estado do livro e entrega tudo pronto aqui; a story usa esta peça direto.
 *
 * Ordem = importância = DOM: h1 "Korú" e a frase (onde estou, o que é),
 * "Continuar" (só com leitura salva) e o caminho Bíblia → Contos → Livro.
 * TIP-01/HIE-01: h1 em text-leitura-titulo, o mesmo degrau do título do
 * passo 1; 3 faixas de tamanho na 1ª dobra (título, texto, interface).
 */

import type * as React from "react"

import { MUNDO } from "@/lib/navigation"

import { ComecePorAqui, type ComecePorAquiProps } from "./comece-por-aqui"
import { Retomar } from "./retomar"

export interface HeroVistaProps {
  /** Frase do Mundo. */
  frase: string
  /** Editor ao vivo do admin: sem "Continuar". */
  editor?: boolean
  /** Banner de fundo da 1ª dobra, atrás do h1 (slot-banner-home, trocado em Arquivo · Imagens). */
  banner?: React.ReactNode
  /** O caminho de leitura, já resolvido. */
  comece: Omit<ComecePorAquiProps, "className">
}

export function HeroVista({ frase, editor = false, banner, comece }: HeroVistaProps) {
  return (
    <section data-home-hero="" aria-labelledby="hero-titulo" className="group/home text-left">
      {/* Banner de ponta a ponta na 1ª dobra; "Korú", a frase e o "Continuar" por cima. */}
      <div className="relative isolate flex min-h-[62svh] flex-col justify-end overflow-hidden bg-mist-100 md:min-h-[72svh] [@media(max-height:600px)]:min-h-[85svh]">
        {banner && (
          <div data-slot-banner="slot-banner-home" className="absolute inset-0 -z-10">
            {banner}
          </div>
        )}
        {/* Véu claro de baixo para cima: o texto em tinta lê sobre qualquer imagem. */}
        <div aria-hidden="true" className="absolute inset-0 -z-10 bg-gradient-to-t from-paper via-paper/60 to-transparent" />
        <div className="site-container flex w-full flex-col items-start pt-24 pb-10 md:pb-14">
          <h1 id="hero-titulo" className="font-display text-hero font-light [@media(max-height:600px)]:text-leitura-titulo">
            Korú
          </h1>
          <p className="mt-2 max-w-[34ch] text-balance font-serif text-obra md:mt-3">{frase}</p>
          {!editor && <Retomar padrao={MUNDO} className="mt-6" />}
        </div>
      </div>

      <div className="site-container pb-12 md:pb-16">
        <ComecePorAqui className="mt-8 md:mt-10 [@media(max-height:600px)]:mt-4" {...comece} />
      </div>
    </section>
  )
}
