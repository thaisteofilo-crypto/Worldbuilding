import { Skeleton, SkeletonContainer } from "@/components/ui/skeleton"

/* Skeleton nas proporções da ficha: capa no topo, nome, frase e botão. */
export default function Carregando() {
  return (
    <SkeletonContainer
      aria-label="Carregando a ficha"
      className="md:mx-auto md:grid md:max-w-[var(--grid-max)] md:grid-cols-12 md:gap-x-[10px] md:px-5 md:pt-12"
    >
      <div className="flex min-h-[calc(100svh-var(--header-h))] flex-col md:contents">
        <Skeleton className="min-h-[34svh] flex-1 rounded-none md:col-span-5 md:aspect-[2/3] md:flex-none md:rounded-sm" />
        <div className="flex flex-col gap-4 px-[18px] pb-8 pt-6 md:col-span-6 md:col-start-7 md:px-0">
          <Skeleton className="h-9 w-1/2" />
          <Skeleton className="h-5 w-full" />
          <Skeleton className="h-5 w-4/5" />
          <Skeleton className="h-12 w-full rounded-full sm:w-64" />
        </div>
      </div>
    </SkeletonContainer>
  )
}
