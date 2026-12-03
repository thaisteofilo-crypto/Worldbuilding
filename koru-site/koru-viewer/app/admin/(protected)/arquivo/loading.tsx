import { Skeleton, SkeletonContainer } from "@/components/ui/skeleton"

/* Esqueleto de Site → Imagens (e "ver no site") nas proporções reais (HEU-11): título do grupo e itens com miniatura 16:9. Textos, Perguntas e Contas têm o próprio loading.tsx. */
export default function SiteLoading() {
  return (
    <SkeletonContainer aria-label="Carregando" className="flex flex-col gap-6">
      <Skeleton className="h-8 w-56 rounded-md" />
      {Array.from({ length: 3 }, (_, i) => (
        <div key={i} className="flex flex-col gap-3 sm:flex-row sm:gap-6">
          <Skeleton className="aspect-[16/9] w-full rounded-md sm:w-80" />
          <div className="flex flex-1 flex-col gap-2">
            <Skeleton className="h-6 w-48 rounded-full" />
            <Skeleton className="h-5 w-64 max-w-full rounded-full" />
            <Skeleton className="h-11 w-40 rounded-full" />
          </div>
        </div>
      ))}
    </SkeletonContainer>
  )
}
