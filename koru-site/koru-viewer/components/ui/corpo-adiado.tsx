import * as React from "react"

import { GRADE_LEITURA } from "@/components/leitura/cabecalho-leitura"
import leitura from "@/components/leitura/leitura.module.css"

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
  return (
    <React.Suspense fallback={fallback === undefined ? <LinhasEsqueleto /> : fallback}>
      {/* MOV-02: o corpo chega por fade de 200ms, não num salto (.chega é display:contents). */}
      <div className="chega">{children}</div>
    </React.Suspense>
  )
}

/* Um bloco só, na altura de 6 linhas de texto: o boundary de fora precisa
 * ficar abaixo de ~12,8 KB contando o shell, então cada byte aqui conta. */
/* DIAG-01: mesma grade e mesma coluna do cabeçalho e do corpo (eixo e
 * largura iguais; 6lh na entrelinha do texto), sem salto quando ele chega.
 * A11Y-10: data-slot="skeleton-container" faz a regra sem-JS de
 * app/globals.css esconder este bloco; sem ele, com JS desligado, o bloco
 * de 6 linhas (173px em 390, 233px em 1440) ficava na tela acima do texto. */
function LinhasEsqueleto() {
  return <div aria-hidden="true" data-slot="skeleton-container" className={GRADE_LEITURA}><div className={`${leitura.coluna} ${leitura.corpo}`}><div className="h-[6lh] animate-pulse rounded-sm bg-mist-100" /></div></div>
}
