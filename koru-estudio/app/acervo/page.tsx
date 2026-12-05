import Link from "next/link"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Shell } from "@/components/studio/shell"
import { resumoAcervo } from "@/lib/koru"

export const dynamic = "force-dynamic"

export default function Page() {
  const grupos = resumoAcervo()
  const total = grupos.reduce((n, g) => n + g.entradas, 0)
  return (
    <Shell
      title="Acervos"
      description={`${total} referências em ${grupos.length} grupos. Escolha um grupo para ver os cards e visitar os links.`}
      breadcrumb="Acervo"
    >
      <div className="grid grid-cols-1 gap-3 md:grid-cols-2 min-[1200px]:grid-cols-3">
        {grupos.map((g) => (
          <article key={g.slug} className="flex flex-col gap-4 rounded-(--dashboard-kpi-radius) bg-surface p-5">
            <h2 className="font-display text-lead text-foreground text-balance">{g.titulo}</h2>
            <div className="flex flex-wrap gap-1.5">
              <Badge>{g.entradas} entradas</Badge>
              <Badge variant="success">{g.gratuitas} gratuitas</Badge>
            </div>
            <div className="mt-auto">
              <Button asChild variant="secondary" size="sm">
                <Link href={`/acervo/${g.slug}`}>Abrir</Link>
              </Button>
            </div>
          </article>
        ))}
      </div>
    </Shell>
  )
}
