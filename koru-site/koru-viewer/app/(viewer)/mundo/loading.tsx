import { Skeleton, SkeletonContainer } from "@/components/ui/skeleton"

/* Skeleton nas proporções de /mundo: título, ilustração, busca e linhas de índice. */
export default function Carregando() {
  return (
    <SkeletonContainer aria-label="Carregando o Mundo" className="site-container pb-24 pt-10 md:pt-[66px]">
      <div className="mx-auto flex w-full max-w-[868px] flex-col items-center gap-6">
        <Skeleton className="h-11 w-48" />
        <Skeleton className="aspect-[2.66] w-full max-w-[560px] rounded-md" />
        <Skeleton className="h-6 w-72" />
        <Skeleton className="h-12 w-full max-w-[560px]" />
      </div>
      <div className="mx-auto mt-16 grid w-full max-w-[1100px] gap-16 md:mt-24 lg:grid-cols-2 lg:gap-x-10">
        {[9, 12].map((n, i) => (
          <div key={i} className="flex flex-col">
            <Skeleton className="mb-2.5 h-5 w-32" />
            {Array.from({ length: n }, (_, j) => (
              <Skeleton key={j} className="mt-px h-[52px] w-full rounded-none" />
            ))}
          </div>
        ))}
      </div>
    </SkeletonContainer>
  )
}
