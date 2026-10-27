import { Skeleton, SkeletonContainer } from "@/components/ui/skeleton"

/*
 * Carregando do leitor (P4, HEU-02): skeleton #EDF0E9 nas proporções da
 * página de leitura (capa ≤ 55svh, título centrado, coluna de texto).
 * Sem spinner. Rotas com loading próprio (P2, P3) usam o delas.
 */
export default function Loading() {
  return (
    <SkeletonContainer aria-label="Carregando o texto" className="pb-24">
      <Skeleton className="h-[min(55svh,420px)] w-full rounded-none md:mx-auto md:mt-10 md:h-[min(55svh,520px)] md:max-w-[1000px] md:rounded-md" />
      <div className="site-container mt-10 flex flex-col items-center gap-3 md:mt-14">
        <Skeleton className="h-9 w-3/4 max-w-[560px] md:h-14" />
        <Skeleton className="h-4 w-28" />
      </div>
      <div className="site-container mt-12 flex max-w-[760px] flex-col gap-3.5 md:mt-20">
        {[96, 88, 92, 70, 0, 94, 90, 84, 60, 0, 92, 86].map((w, i) =>
          w === 0 ? (
            <div key={i} className="h-4" />
          ) : (
            <Skeleton key={i} className="h-[18px] md:h-6" style={{ width: `${w}%` }} />
          )
        )}
      </div>
    </SkeletonContainer>
  )
}
