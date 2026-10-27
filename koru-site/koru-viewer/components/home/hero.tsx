/*
 * Primeira dobra da home (HOME-01), no modelo da biblioteca do switch-lit:
 * título em caixa alta, a ilustração "Início", uma frase e exatamente uma
 * ação primária ("Ler" ou "Continuar: [título]", ver continuar.tsx).
 * Sem vídeo, sem altura de tela cheia, sem modal: tudo cabe em 320×568.
 */

import type { Obra } from "@/lib/contracts"
import { Ilustracao } from "@/components/koru/ilustracao"

import { Continuar } from "./continuar"

export interface HeroProps {
  /** Obra de entrada ("Ler" leva até ela; com progresso a P1 troca por "Continuar"). */
  primeira: Obra
  /** Frase única abaixo do título. */
  frase?: string
}

export function Hero({ primeira, frase = "A biblioteca de um mundo onde a memória é matéria." }: HeroProps) {
  return (
    <section
      aria-labelledby="hero-titulo"
      className="site-container flex flex-col items-center pt-8 pb-14 text-center sm:pt-12 md:pt-[72px] md:pb-24"
    >
      <h1
        id="hero-titulo"
        className="font-serif text-caps font-medium uppercase tracking-[0.04em] md:text-caps-lg"
      >
        Korú
      </h1>
      <Ilustracao
        nome="inicio"
        alt="Duas criaturas de chifres encostam as testas sob a luz que desce do teto."
        prioridade
        className="mt-5 max-w-[640px] md:mt-8"
      />
      <p className="mt-5 max-w-[30ch] font-serif text-obra md:mt-8 md:max-w-none md:text-read-lg">{frase}</p>
      <div className="mt-6 md:mt-8">
        <Continuar padrao={primeira} />
      </div>
    </section>
  )
}
