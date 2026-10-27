/*
 * STUB P0 → dono na onda 1: P2. Também usado pela P3 na bíblia (LEI-03).
 * Assinatura final congelada: `FimDeTexto({ obra, publicados, frase, voltar })`.
 * Provisório funcional: 1 frase, pílula preta "Próximo: [título]" com destino
 * de proximoDe() e o link "Voltar". Sem números.
 */

import Link from "next/link"

import type { Obra } from "@/lib/contracts"
import { proximoDe } from "@/lib/navigation"

export interface FimDeTextoProps {
  obra: Obra
  /** Slugs do catálogo no ar; obras fora dele são puladas. */
  publicados?: ReadonlySet<string>
  /** Frase curta antes do botão. */
  frase?: string
  /** Destino do link secundário (padrão: início). */
  voltar?: { href: string; rotulo: string }
}

export function FimDeTexto({
  obra,
  publicados,
  frase = "Fim deste texto.",
  voltar = { href: "/", rotulo: "Voltar" },
}: FimDeTextoProps) {
  const proximo = proximoDe(obra.slug, publicados)
  return (
    <section aria-label="Fim do texto" className="mt-20 border-t border-mist-200 bg-mist-100 py-12">
      <div className="site-container flex flex-col items-center gap-5 text-center">
        <p className="font-serif text-obra">{frase}</p>
        {proximo && (
          <Link
            href={proximo.href}
            className="inline-flex h-12 w-full items-center justify-center rounded-full bg-ink px-[19px] text-ui font-medium text-paper sm:w-auto"
          >
            Próximo: {proximo.titulo}
          </Link>
        )}
        <Link href={voltar.href} className="inline-flex min-h-11 items-center text-ui underline underline-offset-4">
          {voltar.rotulo}
        </Link>
      </div>
    </section>
  )
}
