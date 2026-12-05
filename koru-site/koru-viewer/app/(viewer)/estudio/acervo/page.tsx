import type { Metadata } from "next"

import { Badge } from "@/components/ui/badge"
import { BotaoLink } from "@/components/ui/botao-link"
import { EstudioShell } from "@/components/estudio/estudio-shell"
import { resumoAcervo } from "@/lib/estudio/koru"

export const metadata: Metadata = { title: "Acervos" }

export default function Page() {
  const grupos = resumoAcervo()
  const total = grupos.reduce((n, g) => n + g.entradas, 0)
  return (
    <EstudioShell
      title="Acervos"
      description={`${total} referências em ${grupos.length} grupos. Escolha um grupo para ver os cards e visitar os links.`}
      breadcrumb="Estúdio / Acervo"
    >
      <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
        {grupos.map((g) => (
          <article key={g.slug} className="flex flex-col gap-4 rounded-md bg-mist-100 p-5">
            <h2 className="font-display text-leitura-sub font-light text-balance text-ink">{g.titulo}</h2>
            <div className="flex flex-wrap gap-1.5">
              <Badge>{g.entradas} entradas</Badge>
              <Badge variant="primary">{g.gratuitas} gratuitas</Badge>
            </div>
            <div className="mt-auto">
              <BotaoLink href={`/estudio/acervo/${g.slug}`} variant="secundaria" size="compacto">
                Abrir
              </BotaoLink>
            </div>
          </article>
        ))}
      </div>
    </EstudioShell>
  )
}
