import { Skeleton, SkeletonContainer } from "@/components/ui/skeleton"

/* Esqueleto nas proporções da entrada: título, linha de saúde e linhas de índice (HEU-02). */
export default function AdminLoading() {
  return (
    <SkeletonContainer aria-label="Carregando" className="flex flex-col gap-8">
      <div className="flex items-end justify-between gap-4">
        <Skeleton className="h-9 w-40 md:h-14 md:w-56" />
        <Skeleton className="h-12 w-32 rounded-full" />
      </div>
      <Skeleton className="h-5 w-48" />
      <div className="flex flex-col">
        <Skeleton className="mb-3 h-5 w-24" />
        {Array.from({ length: 6 }, (_, i) => (
          <Skeleton key={i} className="mb-px h-14 w-full rounded-none" />
        ))}
      </div>
    </SkeletonContainer>
  )
}
