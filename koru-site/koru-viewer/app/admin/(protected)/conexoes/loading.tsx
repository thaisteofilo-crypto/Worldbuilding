import { Skeleton, SkeletonContainer } from "@/components/ui/skeleton"

/* Carregando (HEU-11): título + resumo, a área de divulgar (obra, peça) e as 4 linhas de canal, nas proporções reais. */
export default function ConexoesCarregando() {
  return (
    <SkeletonContainer aria-label="Carregando as conexões" className="flex flex-col gap-8 md:gap-12">
      <div className="flex flex-col gap-2">
        <Skeleton className="h-13 w-48 rounded-md md:h-20 md:w-80" />
        <Skeleton className="h-16 w-full max-w-xl rounded-md md:h-11" />
      </div>
      <div className="flex flex-col gap-4 md:gap-6">
        <Skeleton className="h-8 w-56 rounded-md" />
        <div className="flex flex-col gap-1">
          <Skeleton className="h-5 w-32 rounded-full" />
          <Skeleton className="h-12 w-72 max-w-full rounded-full" />
        </div>
        <div className="grid gap-4 sm:grid-cols-[12rem_1fr] sm:gap-8">
          <Skeleton className="aspect-[4/5] w-40 rounded-sm sm:w-full" />
          <div className="flex flex-col gap-2">
            <Skeleton className="h-12 w-72 max-w-full rounded-full" />
            <Skeleton className="h-12 w-56 rounded-full" />
          </div>
        </div>
      </div>
      <div className="flex flex-col gap-3">
        <Skeleton className="h-8 w-48 rounded-md" />
        {Array.from({ length: 4 }, (_, i) => (
          <Skeleton key={i} className="h-18 w-full rounded-md" />
        ))}
      </div>
    </SkeletonContainer>
  )
}
