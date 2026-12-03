import Link from "next/link"
import { ArrowRightIcon } from "@phosphor-icons/react/dist/ssr"

import type { ProximoPasso as Passo } from "@/app/admin/_lib/passos"
import { Button } from "@/components/ui/button"

/*
 * Próximo passo do painel (R6: HIE-01, HIE-03, FLX-01). Uma faixa própria,
 * logo abaixo do título: o rótulo "Próximo passo", o que fazer (16–20px,
 * nada abaixo de 15px) e, quando há, a ação primária da tela (a única
 * pílula preta do painel). Some quando não há nada a fazer.
 */
export function ProximoPasso({ passo }: { passo: Passo | null }) {
  if (!passo) return null
  return (
    <section
      aria-labelledby="proximo-passo"
      data-slot="proximo-passo"
      className="flex flex-col gap-4 rounded-md border border-ink bg-mist-100 p-5 md:flex-row md:items-center md:gap-8 md:p-6"
    >
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <p className="text-ui font-bold">Próximo passo</p>
        <h2 id="proximo-passo" className="font-serif text-obra">
          {passo.titulo}
        </h2>
        <p className="max-w-[56ch] text-ui">{passo.ajuda}</p>
      </div>
      {passo.acao && (
        <Button asChild className="self-start md:self-center">
          <Link href={passo.acao.href}>
            {passo.acao.rotulo}
            <ArrowRightIcon aria-hidden="true" />
          </Link>
        </Button>
      )}
    </section>
  )
}
