import * as React from "react"

import { cn } from "@/lib/utils"

/*
 * Grafismo da obra (07-identidade-doppler.md, emenda 2026-10-28): estrutura
 * de listras da série Doppler, degradê nas cores da marca (Fundações), fundo
 * claro mist-100 e grão switch-lit. Único por chave (slug do catálogo ou
 * "personagens/<slug>").
 *
 * Tamanho (emenda 2026-10-28, ajuste da autora): o grafismo ocupa TODA a
 * área destinada a ele, de ponta a ponta, como as capas anteriores: bloco em
 * inset 0, sem moldura nem respiro interno, raio herdado pelo
 * overflow-hidden do pai. O SVG vem sem margem própria (.m0) e na proporção
 * do componente (.r<largura/altura>), e o <img> cobre a área (object-cover).
 *
 * O SVG vem da rota estática /grafismo/<chave>[.r<p>].m0.svg (gerado no
 * servidor, cache imutável): aqui só há <picture>/<img>, então serve em
 * Server e Client Components sem levar o gerador para o navegador.
 * Decorativo sempre (alt="", aria-hidden): o título aparece em texto fora.
 *
 * `proporcao`: largura/altura do componente (número) ou { base, lg } quando a
 * área muda de forma a partir de 1024px (faixa de abertura).
 * `ajuste`: mantido por compatibilidade; os dois valores cobrem a área.
 */

/** Versão do gerador: muda quando o desenho muda (o cache é imutável). */
const VERSAO_GRAFISMO = "7"

const fmt = (r: number) => String(Math.round(Math.min(4, Math.max(0.5, r)) * 20) / 20)

/** Camada: "" = SVG inteiro; "g0" = sem grão; "gn" = só grão; "gp" = só poeira. */
type Camada = "" | "g0" | "gn" | "gp"

function urlGrafismo(chave: string, proporcao = 1, camada: Camada = ""): string {
  const r = fmt(proporcao)
  return `/grafismo/${chave}${r === "1" ? "" : `.r${r}`}.m0${camada ? `.${camada}` : ""}.svg?v=${VERSAO_GRAFISMO}`
}

/*
 * PERF-02: na primeira dobra (`prioridade`) o grafismo chega em três <img>
 * empilhados. O desenho sem grão pinta primeiro e é o LCP; o grão
 * (soft-light, como dentro do SVG) e a poeira pintam por cima em seguida.
 * O feTurbulence leva ~1 s para rasterizar no celular e, numa camada só,
 * segurava o LCP. Fora da primeira dobra segue um <img> só.
 */
const CAMADAS_PRIORIDADE: { camada: Camada; classe: string }[] = [
  { camada: "g0", classe: "" },
  { camada: "gn", classe: "absolute inset-0 mix-blend-soft-light" },
  { camada: "gp", classe: "absolute inset-0" },
]

export function GrafismoDoppler({
  chave,
  ajuste = "conter",
  proporcao = 1,
  prioridade = false,
  sizes,
  className,
}: {
  chave: string
  ajuste?: "conter" | "cobrir"
  proporcao?: number | { base: number; lg: number }
  prioridade?: boolean
  /** Largura exibida (atributo sizes), a mesma do Image do card (M8-PERF-01). */
  sizes?: string
  className?: string
}) {
  const base = typeof proporcao === "number" ? proporcao : proporcao.base
  const lg = typeof proporcao === "number" ? null : proporcao.lg
  const camada = (c: Camada, extra: string, primeira: boolean) => {
    const img = (
      <img
        src={urlGrafismo(chave, base, c)}
        alt=""
        width={400}
        height={Math.round(400 / base)}
        sizes={sizes}
        loading={prioridade ? "eager" : "lazy"}
        fetchPriority={prioridade && primeira ? "high" : undefined}
        decoding={prioridade && primeira ? undefined : "async"}
        className={cn("block size-full object-cover", extra)}
      />
    )
    return lg ? (
      <picture key={c} className={cn("block size-full", extra && "absolute inset-0")}>
        <source media="(min-width: 1024px)" srcSet={urlGrafismo(chave, lg, c)} />
        {img}
      </picture>
    ) : (
      <React.Fragment key={c}>{img}</React.Fragment>
    )
  }
  return (
    <span
      data-slot="grafismo"
      data-ajuste={ajuste}
      aria-hidden="true"
      className={cn(
        "absolute inset-0 block bg-mist-100 p-0",
        prioridade && "isolate",
        className
      )}
    >
      {prioridade
        ? CAMADAS_PRIORIDADE.map(({ camada: c, classe }, i) => camada(c, classe, i === 0))
        : camada("", "", true)}
    </span>
  )
}
