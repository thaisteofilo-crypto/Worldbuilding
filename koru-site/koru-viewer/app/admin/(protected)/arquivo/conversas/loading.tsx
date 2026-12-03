import { Skeleton, SkeletonContainer } from "@/components/ui/skeleton"

/* Esqueleto de Site → Perguntas nas proporções reais (HEU-11): título e frase, o cartão da pergunta da vez e a linha recolhida das que já estão no site. */
export default function PerguntasLoading() {
  return (
    <SkeletonContainer aria-label="Carregando as perguntas" className="flex flex-col gap-6">
      <div className="flex flex-col gap-2">
        <Skeleton className="h-7 w-52 rounded-md" />
        <Skeleton className="h-5 w-80 max-w-full rounded-full" />
      </div>
      <div className="flex flex-col gap-6 rounded-md border border-ink p-5 md:p-6">
        <div className="flex flex-col gap-2">
          <Skeleton className="h-6 w-3/4 rounded-full" />
          <Skeleton className="h-4 w-32 rounded-full" />
        </div>
        <div className="flex flex-col gap-2">
          <Skeleton className="h-4 w-36 rounded-full" />
          <Skeleton className="h-5 w-full rounded-full" />
          <Skeleton className="h-5 w-2/3 rounded-full" />
        </div>
        <div className="flex flex-wrap gap-2">
          <Skeleton className="h-12 w-32 rounded-full" />
          <Skeleton className="h-12 w-28 rounded-full" />
        </div>
      </div>
      <Skeleton className="h-12 w-full rounded-md" />
    </SkeletonContainer>
  )
}
