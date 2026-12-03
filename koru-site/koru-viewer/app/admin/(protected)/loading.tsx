import { Skeleton, SkeletonContainer } from "@/components/ui/skeleton"

/*
 * Esqueleto do painel nas proporções reais (HEU-11): título + frase e o
 * botão, a faixa do próximo passo e as 3 etapas do plano (64px cada).
 */
export default function AdminLoading() {
  return (
    <SkeletonContainer aria-label="Carregando" className="flex flex-col gap-8 md:gap-12">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex flex-col gap-2">
          <Skeleton className="h-12 w-40 rounded-md md:h-20 md:w-64" />
          <Skeleton className="h-5 w-72 max-w-full rounded-full" />
        </div>
        <Skeleton className="h-12 w-36 rounded-full" />
      </div>
      <Skeleton className="h-36 w-full rounded-md md:h-28" />
      <div className="flex flex-col gap-4">
        <Skeleton className="h-12 w-72 max-w-full rounded-md" />
        <div className="flex flex-col gap-2">
          {Array.from({ length: 3 }, (_, i) => (
            <Skeleton key={i} className="h-16 w-full rounded-md" />
          ))}
        </div>
      </div>
    </SkeletonContainer>
  )
}
