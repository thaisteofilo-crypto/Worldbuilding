import { Shell } from "@/components/studio/shell"
import { DecisoesTable } from "@/components/studio/tables"
import { listDecisoes } from "@/lib/koru"

export const dynamic = "force-dynamic"

export default function Page() {
  const rows = listDecisoes()
  const pend = rows.filter((r) => r.pendente).length
  return (
    <Shell
      title="Decisões"
      description={`${rows.length} divergências entre a v0 e o ebook, ${pend} ainda pendentes. A v0 prevalece onde tem resposta única.`}
      breadcrumb="Decisões / Divergências"
    >
      <DecisoesTable rows={rows} />
    </Shell>
  )
}
