import { Skeleton, SkeletonContainer } from "@/components/ui/skeleton"

/*
 * Carregando a home (P1): skeleton nas proporções reais da página —
 * cabeçalho com fio, título, ilustração 2.66:1, frase, botão, carrossel de
 * capas 2:3 e linhas do índice. Sem spinner (HEU-02).
 */
export default function CarregandoHome() {
  return (
    <SkeletonContainer aria-label="Carregando a biblioteca">
      <div className="h-[var(--header-h)] border-b border-ink" />
      <div className="site-container flex flex-col items-center pt-8 pb-14 sm:pt-12 md:pt-[72px] md:pb-24">
        <Skeleton className="h-11 w-40 md:h-[50px] md:w-56" />
        <Skeleton className="mt-5 aspect-[2.66] w-full max-w-[640px] md:mt-8" />
        <Skeleton className="mt-5 h-[46px] w-64 max-w-full md:mt-8 md:h-[34px] md:w-[30rem]" />
        <Skeleton className="mt-6 h-12 w-20 rounded-full md:mt-8" />
      </div>
      <div className="site-container">
        <div className="border-b border-ink pb-3">
          <Skeleton className="h-[19px] w-36" />
        </div>
        <div className="mt-2.5 flex gap-2.5 overflow-hidden">
          {[0, 1, 2, 3].map((i) => (
            <Skeleton
              key={i}
              className="aspect-[2/3] shrink-0 basis-[78%] sm:basis-[calc((100%-10px)/2)] md:basis-[calc((100%-20px)/3)] lg:basis-[calc((100%-30px)/4)]"
            />
          ))}
        </div>
      </div>
      <div className="site-container mt-20 md:mt-32">
        <div className="border-b-2 border-ink pb-1.5">
          <Skeleton className="h-[19px] w-40" />
        </div>
        {Array.from({ length: 11 }, (_, i) => (
          <div key={i} className="flex h-[56px] items-center gap-3 border-b border-ink">
            <Skeleton className="ms-2 size-3 rounded-full" />
            <Skeleton className="h-5 w-32" />
          </div>
        ))}
      </div>
    </SkeletonContainer>
  )
}
