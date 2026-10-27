import { Skeleton, SkeletonContainer } from "@/components/ui/skeleton"

/* Skeleton nas proporções da parte da bíblia: título central e coluna de texto. */
export default function Carregando() {
  return (
    <SkeletonContainer aria-label="Carregando a bíblia" className="site-container">
      <div className="flex flex-col items-center gap-3 py-10">
        <Skeleton className="h-9 w-3/4 max-w-[28rem]" />
        <Skeleton className="h-4 w-40" />
      </div>
      <div className="mx-auto flex w-full max-w-[70ch] flex-col gap-3 pb-24">
        <Skeleton className="h-5 w-full" />
        <Skeleton className="h-5 w-11/12" />
        <Skeleton className="h-5 w-full" />
        <Skeleton className="h-5 w-4/5" />
        <Skeleton className="mt-6 h-5 w-full" />
        <Skeleton className="h-5 w-10/12" />
        <Skeleton className="h-5 w-full" />
      </div>
    </SkeletonContainer>
  )
}
