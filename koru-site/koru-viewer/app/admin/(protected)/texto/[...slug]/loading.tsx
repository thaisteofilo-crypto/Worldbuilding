import { Skeleton, SkeletonContainer } from "@/components/ui/skeleton"

/* Esqueleto da página do texto nas proporções reais (HEU-11): barra de publicar, abas, título e folha. */
export default function TextoLoading() {
  return (
    <SkeletonContainer aria-label="Carregando o texto" className="flex flex-col gap-6">
      <div className="flex min-h-16 items-center justify-between gap-3">
        <Skeleton className="h-5 w-32 rounded-full" />
        <Skeleton className="h-12 w-28 rounded-full" />
      </div>
      <div className="flex gap-2 border-b border-mist-200 pb-3">
        {[72, 72, 96].map((w, i) => (
          <Skeleton key={i} className="h-11 rounded-full" style={{ width: w }} />
        ))}
      </div>
      <div className="mx-auto flex w-full max-w-[56rem] flex-col gap-4">
        <Skeleton className="h-5 w-40 rounded-full" />
        <Skeleton className="h-12 w-3/4 rounded-md md:h-20" />
        {[92, 100, 86, 97, 64].map((w, i) => (
          <Skeleton key={i} className="h-4 rounded-full" style={{ width: `${w}%` }} />
        ))}
      </div>
    </SkeletonContainer>
  )
}
