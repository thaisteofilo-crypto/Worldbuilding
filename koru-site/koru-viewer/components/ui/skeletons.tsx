import { Skeleton, SkeletonContainer } from "@/components/ui/skeleton"

/*
 * Esqueletos de página (HEU-02): #EDF0E9 (bg-mist-100), nas proporções reais
 * de cada tela, sem spinner. Cada loading.tsx de rota usa um destes.
 */

/** Leitura (livro, contos, bíblia): título centrado, coluna de texto, painel no desktop. */
export function SkeletonLeitura({ rotulo = "Carregando o texto" }: { rotulo?: string }) {
  return (
    <SkeletonContainer aria-label={rotulo}>
      <div className="site-container flex flex-col items-center gap-4 pb-9 pt-7 lg:pb-16 lg:pt-14">
        <Skeleton className="h-4 w-28" />
        <Skeleton className="h-11 w-[min(18ch,80%)] lg:h-16" />
        <Skeleton className="h-6 w-[min(28ch,70%)]" />
      </div>
      <div className="site-container lg:grid lg:grid-cols-[minmax(0,1fr)_14.5rem] lg:gap-6 xl:grid-cols-[minmax(0,1fr)_18rem] xl:gap-12">
        <div className="mx-auto flex w-full max-w-[31em] flex-col gap-7">
          {Array.from({ length: 4 }, (_, i) => (
            <div key={i} className="flex flex-col gap-2.5">
              <Skeleton className="h-5 w-full" />
              <Skeleton className="h-5 w-full" />
              <Skeleton className="h-5 w-11/12" />
              <Skeleton className="h-5 w-3/5" />
            </div>
          ))}
        </div>
        <div className="hidden flex-col gap-3 lg:flex">
          <Skeleton className="h-5 w-24" />
          {Array.from({ length: 6 }, (_, i) => (
            <Skeleton key={i} className="h-11 w-full" />
          ))}
        </div>
      </div>
    </SkeletonContainer>
  )
}

/** Home: hero com capa, faixa "Comece por aqui" e índice em linhas. */
export function SkeletonHome() {
  return (
    <SkeletonContainer aria-label="Carregando o início" className="pb-24 md:pb-40">
      <div className="site-container flex flex-col items-center gap-5 pt-8 md:pt-14">
        <Skeleton className="aspect-[16/10] w-full max-w-[868px] md:aspect-[2.66]" />
        <Skeleton className="h-11 w-3/4 max-w-[520px]" />
        <Skeleton className="h-12 w-full max-w-[280px] rounded-full" />
      </div>
      <div className="site-container mt-16 grid grid-cols-2 gap-2.5 md:grid-cols-4">
        {Array.from({ length: 4 }, (_, i) => (
          <Skeleton key={i} className="aspect-[4/5] w-full" />
        ))}
      </div>
      <div className="site-container mt-20 flex flex-col md:mt-32">
        {Array.from({ length: 6 }, (_, i) => (
          <Skeleton key={i} className="mb-px h-14 w-full rounded-none" />
        ))}
      </div>
    </SkeletonContainer>
  )
}

/** Mundo: título, ilustração, busca e as listas em 2 colunas. */
export function SkeletonMundo() {
  return (
    <SkeletonContainer aria-label="Carregando o Mundo" className="site-container pb-24 pt-10 md:pt-[66px]">
      <div className="mx-auto flex w-full max-w-[868px] flex-col items-center gap-6">
        <Skeleton className="h-11 w-40" />
        <Skeleton className="aspect-[2.66] w-full max-w-[400px]" />
        <Skeleton className="h-6 w-3/4 max-w-[36ch]" />
        <Skeleton className="h-12 w-full max-w-[560px]" />
      </div>
      <div className="mx-auto mt-16 grid w-full max-w-[1100px] gap-16 md:mt-24 lg:grid-cols-2 lg:gap-x-10">
        {Array.from({ length: 2 }, (_, c) => (
          <div key={c} className="flex flex-col">
            <Skeleton className="mb-3 h-5 w-32" />
            {Array.from({ length: 7 }, (_, i) => (
              <Skeleton key={i} className="mb-px h-12 w-full rounded-none" />
            ))}
          </div>
        ))}
      </div>
    </SkeletonContainer>
  )
}

/** Ficha: capa (sangrando no mobile, 2:3 no desktop), nome, frase e botão. */
export function SkeletonFicha() {
  return (
    <SkeletonContainer
      aria-label="Carregando a ficha"
      className="md:mx-auto md:grid md:max-w-[var(--grid-max)] md:grid-cols-12 md:gap-x-[10px] md:px-5 md:pb-32 md:pt-12"
    >
      <Skeleton className="h-[34svh] w-full rounded-none md:col-span-5 md:h-auto md:aspect-[2/3] md:rounded-sm" />
      <div className="flex flex-col gap-4 px-[18px] pb-8 pt-6 md:col-span-6 md:col-start-7 md:px-0">
        <Skeleton className="h-11 w-48" />
        <Skeleton className="h-6 w-full max-w-[42ch]" />
        <Skeleton className="h-6 w-2/3" />
        <Skeleton className="h-12 w-full rounded-full sm:w-56" />
        <div className="mt-6 flex flex-col">
          {Array.from({ length: 5 }, (_, i) => (
            <Skeleton key={i} className="mb-px h-12 w-full rounded-none" />
          ))}
        </div>
      </div>
    </SkeletonContainer>
  )
}

/** Entrar: ilustração, título e o formulário. */
export function SkeletonEntrar() {
  return (
    <SkeletonContainer aria-label="Carregando" className="site-container pb-20 pt-8 md:pb-32 md:pt-14">
      <div className="mx-auto flex w-full max-w-[420px] flex-col items-center gap-4">
        <Skeleton className="aspect-[2] w-full max-w-[320px]" />
        <Skeleton className="mt-2 h-10 w-32" />
        <Skeleton className="h-5 w-3/4" />
        <Skeleton className="mt-4 h-12 w-full" />
        <Skeleton className="h-12 w-full" />
        <Skeleton className="h-12 w-full rounded-full" />
      </div>
    </SkeletonContainer>
  )
}
