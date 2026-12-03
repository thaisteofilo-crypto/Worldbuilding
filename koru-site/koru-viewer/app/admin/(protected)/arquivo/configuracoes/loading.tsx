import { Skeleton, SkeletonContainer } from "@/components/ui/skeleton"

/* Esqueleto de Site → Textos nas proporções reais (HEU-11): título e frase, 4 linhas da sanfona e a pílula "Ver a página inicial". */
export default function TextosLoading() {
  return (
    <SkeletonContainer aria-label="Carregando os textos do site" className="flex flex-col gap-6">
      <div className="flex flex-col gap-2">
        <Skeleton className="h-7 w-40 rounded-md" />
        <Skeleton className="h-5 w-80 max-w-full rounded-full" />
      </div>
      <div className="flex flex-col border-t border-ink">
        {Array.from({ length: 4 }, (_, i) => (
          <div key={i} className="flex min-h-16 flex-col justify-center gap-1.5 border-b border-ink py-3">
            <Skeleton className="h-5 w-48 rounded-full" />
            <Skeleton className="h-4 w-72 max-w-full rounded-full" />
          </div>
        ))}
      </div>
      <Skeleton className="h-12 w-52 rounded-full" />
    </SkeletonContainer>
  )
}
