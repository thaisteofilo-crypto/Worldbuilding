/*
 * Primeira dobra da home, só a apresentação (R6: HIE-01/03, FLX-01, BP-02).
 * O Hero (hero.tsx, Server Component) resolve faixa de áudio, imagem e
 * estado do livro e entrega tudo pronto aqui; a story usa esta peça direto.
 *
 * Ordem = importância = DOM: h1 "Korú" e a frase (onde estou, o que é),
 * "Continuar" (só com leitura salva) e o caminho Bíblia → Contos → Livro.
 * TIP-01/HIE-01: h1 em text-leitura-titulo, o mesmo degrau do título do
 * passo 1; 3 faixas de tamanho na 1ª dobra (título, texto, interface).
 *
 * O banner ocupa sozinho a 1ª dobra, com "Korú" (h1) por cima. Abaixo, só a
 * chamada "Converse com Korú" e o campo (client, campo-conversa-hero.tsx);
 * a versão completa, com fundo ASCII e mascote, abre em /conversar
 * (pedido da autora, dez/26).
 */

import type * as React from "react"

import { MUNDO } from "@/lib/navigation"

import { CampoConversaHero } from "./campo-conversa-hero"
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

export function HeroVista({ editor = false, banner, comece }: HeroVistaProps) {
  return (
    <section data-home-hero="" aria-labelledby="hero-titulo" suppressHydrationWarning className="group/home text-left">
      {/* O banner com "Korú" por cima ocupa a 1ª dobra. */}
      <div className="site-container flex w-full flex-col items-start pt-6 md:pt-8">
        <div
            data-slot-banner="slot-banner-home"
            className="relative h-[calc(100svh-var(--header-h)-3rem)] min-h-80 w-full overflow-hidden rounded-md bg-mist-100 md:h-[calc(100svh-var(--header-h)-4rem)]"
          >
            {banner}
            {/* "Korú" por cima do banner, na área escura dos troncos à esquerda (a frase não aparece na home). */}
            <div className="absolute inset-0 flex flex-col items-start justify-center p-6 text-[#fff] [text-shadow:0_1px_24px_rgb(0_0_0/0.3)] md:p-10 lg:pl-[7%]">
              <h1 id="hero-titulo" className="font-display text-hero font-light [@media(max-height:600px)]:text-leitura-titulo">
                Korú
              </h1>
            </div>
          </div>
        {/* Dobra da conversa, simples: chamada e campo. A versão completa (ASCII e mascote) fica em /conversar. */}
        <div className="mx-auto mt-12 flex w-full flex-col items-center text-center md:mt-16 md:max-w-[52rem]">
          <h2 className="font-display text-leitura-titulo font-light text-balance">Converse com Korú</h2>
          <p className="mt-3 max-w-[36rem] font-sans text-read text-ink-muted text-balance">
            Pergunte sobre a luz, a memória e quem habita o Akwu.
          </p>
          {!editor && <CampoConversaHero className="mt-8 w-full text-left" />}
        </div>
      </div>

      <div className="site-container pb-12 md:pb-16">
        <ComecePorAqui
          className="mt-8 md:mt-10 [@media(max-height:600px)]:mt-4"
          {...comece}
          abaixoDaBiblia={editor ? undefined : <Retomar padrao={MUNDO} />}
        />
      </div>
    </section>
  )
}
