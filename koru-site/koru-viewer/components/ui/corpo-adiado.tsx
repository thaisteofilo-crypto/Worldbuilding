import * as React from "react"

/*
 * PERF-02: o React (Fizz) "terceiriza" um boundary de Suspense já pronto
 * quando ele passa de ~12,8 KB (progressiveChunkSize): manda o fallback do
 * loading.tsx no HTML e o conteúdo num <div hidden>, revelado depois por
 * script. Com o texto inteiro dentro do boundary da rota, a capa e o título
 * (o LCP) esperavam essa revelação (render delay de ~90% no Lighthouse).
 *
 * Embrulhar a parte pesada (o corpo do texto, as seções abaixo da dobra)
 * num boundary próprio deixa o boundary da rota pequeno: capa e título vão
 * no HTML inicial, e só o corpo chega pelo caminho da revelação. O fallback
 * ocupa o lugar das primeiras linhas (blocos mist-100, HEU-02); `fallback`
 * aceita outro desenho (ou null abaixo da dobra).
 */
export function CorpoAdiado({
  children,
  fallback,
}: {
  children: React.ReactNode
  fallback?: React.ReactNode
}) {
  return <React.Suspense fallback={fallback === undefined ? <LinhasEsqueleto /> : fallback}>{children}</React.Suspense>
}

/* Um bloco só, na altura de 6 linhas de texto: o boundary de fora precisa
 * ficar abaixo de ~12,8 KB contando o shell, então cada byte aqui conta. */
function LinhasEsqueleto() {
  return <div aria-hidden="true" className="site-container"><div className="mx-auto h-[6lh] max-w-[31em] animate-pulse rounded-sm bg-mist-100" /></div>
}
