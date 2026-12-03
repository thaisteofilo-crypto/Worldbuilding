import { Skeleton, SkeletonContainer } from "@/components/ui/skeleton"

/* Esqueleto de Site → Contas nas proporções reais (HEU-11): título e frase, a pílula da ação e a tabela (cabeçalho + linhas). */
export default function ContasLoading() {
  return (
    <SkeletonContainer aria-label="Carregando as contas" className="flex flex-col gap-6">
      <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-4">
        <div className="flex flex-col gap-2">
          <Skeleton className="h-7 w-28 rounded-md" />
          <Skeleton className="h-5 w-72 max-w-full rounded-full" />
        </div>
        <Skeleton className="h-12 w-44 rounded-full" />
      </div>
      <div className="flex flex-col">
        <Skeleton className="h-11 w-full rounded-md" />
        {Array.from({ length: 6 }, (_, i) => (
          <div key={i} className="grid grid-cols-[1fr_1.4fr_5rem] gap-4 border-b border-mist-200 py-3.5">
            <Skeleton className="h-5 rounded-full" />
            <Skeleton className="h-5 rounded-full" />
            <Skeleton className="h-5 rounded-full" />
          </div>
        ))}
      </div>
    </SkeletonContainer>
  )
}
