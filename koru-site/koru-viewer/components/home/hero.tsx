/*
 * STUB P0 → dono na onda 1: P1 (home).
 * Assinatura final congelada: `Hero({ primeira })`.
 * Provisório: título em caixa alta, 1 frase e 1 botão primário "Ler".
 */

import Link from "next/link"

import type { Obra } from "@/lib/contracts"

export interface HeroProps {
  /** Obra de entrada ("Ler" leva até ela; com progresso a P1 troca por "Continuar"). */
  primeira: Obra
  /** Frase única abaixo do título. */
  frase?: string
}

export function Hero({ primeira, frase = "Um mundo cuja física é baseada em memória." }: HeroProps) {
  return (
    <section aria-labelledby="hero-titulo" className="site-container flex flex-col items-center gap-6 py-16 text-center">
      <h1 id="hero-titulo" className="font-serif text-caps font-medium uppercase tracking-[0.06em] md:text-caps-lg">
        Korú
      </h1>
      <p className="max-w-[36ch] font-serif text-obra">{frase}</p>
      <Link
        href={primeira.href}
        className="inline-flex h-12 items-center justify-center rounded-full bg-ink px-[19px] text-ui font-medium text-paper"
      >
        Ler
      </Link>
    </section>
  )
}
