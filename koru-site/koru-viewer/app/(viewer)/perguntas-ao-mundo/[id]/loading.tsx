import { Skeleton, SkeletonContainer } from "@/components/ui/skeleton"

/* Esqueleto nas proporções de uma conversa (R6, HEU-11): rótulo, a pergunta
 * como título, e as trocas (rótulo + parágrafos) separadas por fio.
 * Com este boundary, o notFound() de uma conversa inexistente chega já no
 * stream: o Next responde 200 com o corpo do 404 e marca noindex. A espera
 * visível (dados do banco) vale mais que o status (decisão da rodada 6). */
export default function Carregando() {
  return (
    <SkeletonContainer aria-label="Carregando a conversa" className="site-container pb-24 pt-10 md:pt-16">
      <div className="mx-auto flex max-w-[42rem] flex-col">
        <div className="flex flex-col gap-3 border-b border-ink pb-6">
          <Skeleton className="h-5 w-40" />
          <Skeleton className="h-9 w-4/5 md:h-12" />
        </div>
        {Array.from({ length: 2 }, (_, i) => (
          <div key={i} className="flex flex-col gap-3 border-b border-mist-200 py-8">
            <Skeleton className="h-5 w-36" />
            <Skeleton className="h-6 w-full" />
            <Skeleton className="h-6 w-11/12" />
            <Skeleton className="h-6 w-3/5" />
          </div>
        ))}
      </div>
    </SkeletonContainer>
  )
}
