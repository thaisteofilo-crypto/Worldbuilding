import { cn } from "@/lib/utils"

/*
 * Grafismo Doppler da obra (07-identidade-doppler.md, IDV-05). Substitui a
 * capa granulada em todo o site: bloco preto com as listras da série e o
 * grão switch-lit por cima, único por chave (slug do catálogo ou
 * "personagens/<slug>").
 *
 * O SVG vem da rota estática /grafismo/<chave>.svg (gerado no servidor,
 * cache imutável): aqui só há um <img>, então serve em Server e Client
 * Components sem levar o gerador para o navegador. Decorativo sempre
 * (alt="", aria-hidden): o título da obra aparece em texto fora dele.
 *
 * `ajuste`:
 * - "conter" (padrão): o quadrado inteiro, centrado no bloco preto (cards,
 *   faixas de abertura);
 * - "cobrir": recorta para preencher (miniaturas fora do quadrado).
 */

/** Versão do gerador: muda quando o desenho muda (o cache é imutável). */
const VERSAO_GRAFISMO = "1"

function urlGrafismo(chave: string): string {
  return `/grafismo/${chave}.svg?v=${VERSAO_GRAFISMO}`
}

export function GrafismoDoppler({
  chave,
  ajuste = "conter",
  prioridade = false,
  className,
}: {
  chave: string
  ajuste?: "conter" | "cobrir"
  prioridade?: boolean
  className?: string
}) {
  return (
    <span data-slot="grafismo" aria-hidden="true" className={cn("absolute inset-0 block bg-dp-fundo", className)}>
      {/* eslint-disable-next-line @next/next/no-img-element -- SVG estático; next/image não otimiza SVG */}
      <img
        src={urlGrafismo(chave)}
        alt=""
        width={400}
        height={400}
        loading={prioridade ? "eager" : "lazy"}
        fetchPriority={prioridade ? "high" : undefined}
        decoding="async"
        className={cn("size-full", ajuste === "cobrir" ? "object-cover" : "object-contain")}
      />
    </span>
  )
}
