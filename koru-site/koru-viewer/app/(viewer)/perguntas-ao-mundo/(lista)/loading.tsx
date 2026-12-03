import { Skeleton, SkeletonContainer } from "@/components/ui/skeleton"

/* Skeleton nas proporções de /perguntas-ao-mundo: título, campo e acordeão.
 * Fica no grupo (lista)/; a conversa ([id]) tem o seu próprio loading.tsx. */
export default function Carregando() {
  return (
    <SkeletonContainer aria-label="Carregando as perguntas" className="site-container pb-24 pt-10 md:pt-[66px]">
      <div className="mx-auto flex w-full max-w-[760px] flex-col gap-10">
        <div className="flex flex-col gap-3">
          <Skeleton className="h-11 w-4/5" />
          <Skeleton className="h-6 w-3/5" />
        </div>
        <div className="flex flex-col gap-2">
          <Skeleton className="h-5 w-40" />
          <Skeleton className="h-12 w-full" />
        </div>
        <div className="flex flex-col">
          <Skeleton className="mb-2.5 h-5 w-32" />
          {Array.from({ length: 5 }, (_, i) => (
            <Skeleton key={i} className="mt-px h-[52px] w-full rounded-sm" />
          ))}
        </div>
      </div>
    </SkeletonContainer>
  )
}
