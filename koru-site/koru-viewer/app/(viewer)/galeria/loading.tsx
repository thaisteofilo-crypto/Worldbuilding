import { Skeleton, SkeletonContainer } from "@/components/ui/skeleton"

/* Skeleton nas proporções da galeria: cabeçalho e grade 4:5. */
export default function Carregando() {
  return (
    <SkeletonContainer aria-label="Carregando a galeria" className="site-container pb-24 pt-10 md:pt-[66px]">
      <div className="mb-8 flex flex-col gap-3 border-b border-mist-200 pb-5 md:mb-10">
        <Skeleton className="h-11 w-48" />
        <Skeleton className="h-6 w-36" />
      </div>
      <div className="grid grid-cols-2 gap-2.5 md:grid-cols-3 lg:grid-cols-4">
        {Array.from({ length: 8 }, (_, i) => (
          <Skeleton key={i} className="aspect-[4/5] w-full" />
        ))}
      </div>
    </SkeletonContainer>
  )
}
