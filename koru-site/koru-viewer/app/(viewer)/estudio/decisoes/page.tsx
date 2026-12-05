import type { Metadata } from "next"

import { EstudioShell } from "@/components/estudio/estudio-shell"
import { DecisoesTable } from "@/components/estudio/tabelas"
import { listDecisoes } from "@/lib/estudio/koru"

export const metadata: Metadata = { title: "Decisões" }

export default function Page() {
  const rows = listDecisoes()
  const pend = rows.filter((r) => r.pendente).length
  return (
    <EstudioShell
      title="Decisões"
      description={`${rows.length} divergências entre a v0 e o ebook, ${pend} ainda pendentes. A v0 prevalece onde tem resposta única.`}
      breadcrumb="Estúdio / Decisões / Divergências"
    >
      <DecisoesTable rows={rows} />
    </EstudioShell>
  )
}
