/*
 * Esqueleto da página de leitura (HEU-02, PERF-02): mesmas proporções da
 * página pronta (capa, rótulo, título, coluna), para não haver salto
 * quando o texto chega. Skeleton na superfície sage do tema.
 */

import { Skeleton, SkeletonContainer } from "@/components/ui/skeleton"

export function CarregandoLeitura() {
  return (
    <SkeletonContainer aria-label="Carregando o texto">
      <div className="lg:mx-auto lg:max-w-[1440px] lg:px-5 lg:pt-5">
        <Skeleton className="h-[28svh] min-h-40 rounded-none lg:h-[40svh] lg:rounded-sm" />
      </div>
      <div className="site-container flex flex-col items-center gap-4 pb-9 pt-7 lg:pb-16 lg:pt-14">
        <Skeleton className="h-4 w-32" />
        <Skeleton className="h-9 w-56 lg:h-14 lg:w-96" />
      </div>
      <div className="site-container">
        <div className="mx-auto flex max-w-[33em] flex-col gap-3 text-read lg:max-w-[30em] lg:text-read-lg">
          {Array.from({ length: 9 }, (_, i) => (
            <Skeleton key={i} className={i % 4 === 3 ? "h-5 w-3/5" : "h-5 w-full"} />
          ))}
        </div>
      </div>
    </SkeletonContainer>
  )
}
