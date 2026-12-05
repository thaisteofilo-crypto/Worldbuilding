import { Empty, EmptyDescription, EmptyHeader, EmptyTitle } from "@/components/ui/empty"

export function FichasVazio() {
  return (
    <Empty className="rounded-(--dashboard-kpi-radius) bg-surface">
      <EmptyHeader>
        <EmptyTitle>Nenhuma ficha ainda</EmptyTitle>
        <EmptyDescription>As fichas aparecem aqui quando forem criadas na subpasta fichas, uma por conceito.</EmptyDescription>
      </EmptyHeader>
    </Empty>
  )
}
