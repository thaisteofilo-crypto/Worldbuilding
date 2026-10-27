/*
 * Fim do texto (LEI-03). Contrato P0:
 * `FimDeTexto({ obra, publicados, frase, voltar })`. Também usado pela P3
 * nas partes da bíblia.
 * Uma frase, a pílula preta "Próximo: [título]" (destino de proximoDe(),
 * largura total no mobile, ≥ 48px) e o link "Voltar". Exatamente 2
 * interativos, nenhum número, nenhum contador. Gerado pelo layout: o
 * conteúdo dos textos (inclusive o epílogo) não é tocado.
 */

import Link from "next/link"

import type { Obra } from "@/lib/contracts"
import { proximoDe } from "@/lib/navigation"
import { ProximoLink } from "@/components/leitura/proximo-link"

export interface FimDeTextoProps {
  obra: Obra
  /** Slugs do catálogo no ar; obras fora dele são puladas. */
  publicados?: ReadonlySet<string>
  /** Frase curta antes do botão. */
  frase?: string
  /** Destino do link secundário (padrão: início). */
  voltar?: { href: string; rotulo: string }
}

function fraseDe(obra: Obra): string {
  switch (obra.tipo) {
    case "capitulo":
      return "Fim do capítulo."
    case "epilogo":
      return "Fim do livro."
    case "conto":
      return "Fim do conto."
    case "biblia":
      return "Fim desta parte."
    default:
      return "Fim deste texto."
  }
}

export function FimDeTexto({ obra, publicados, frase, voltar = { href: "/", rotulo: "Voltar ao início" } }: FimDeTextoProps) {
  const proximo = proximoDe(obra.slug, publicados)
  return (
    <section aria-label="Fim do texto" data-slot="fim-de-texto" className="mt-24 lg:mt-32">
      <div className="site-container">
        <div aria-hidden="true" className="mx-auto mb-12 h-1.5 w-14 bg-ink lg:w-[90px]" />
      </div>
      <div className="border-t border-mist-200 bg-mist-100 py-12 lg:py-16">
        <div className="site-container flex flex-col items-center gap-6 text-center">
          <p className="font-serif text-[1.5rem] leading-[1.5625rem] lg:text-[1.75rem] lg:leading-[1.875rem]">
            {frase ?? fraseDe(obra)}
          </p>
          {proximo && <ProximoLink origem={obra.slug} href={proximo.href} titulo={proximo.titulo} />}
          <Link href={voltar.href} className="inline-flex min-h-11 items-center px-2 font-sans text-ui underline underline-offset-4">
            {voltar.rotulo}
          </Link>
        </div>
      </div>
    </section>
  )
}
