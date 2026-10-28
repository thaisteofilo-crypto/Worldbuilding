import { cn } from "@/lib/utils"

/*
 * Grafismo da obra (07-identidade-doppler.md, emenda 2026-10-28): estrutura
 * de listras da série Doppler, degradê nas cores da marca (Fundações), fundo
 * claro mist-100 e grão switch-lit. Único por chave (slug do catálogo ou
 * "personagens/<slug>").
 *
 * Tamanho: o grafismo ocupa a ÁREA ÚTIL do componente que o recebe. O bloco
 * preenche o componente (inset 0, herda o raio pelo overflow-hidden do pai)
 * e o desenho fica dentro da margem base --grafismo-margem (padrão 1rem =
 * padding do Card base, px-4/py-4). O SVG vem sem margem própria (.m0) e na
 * proporção da área útil (.r<largura/altura>), então não encolhe num
 * quadrado no meio de uma faixa larga nem invade a margem.
 *
 * O SVG vem da rota estática /grafismo/<chave>[.r<p>].m0.svg (gerado no
 * servidor, cache imutável): aqui só há <picture>/<img>, então serve em
 * Server e Client Components sem levar o gerador para o navegador.
 * Decorativo sempre (alt="", aria-hidden): o título aparece em texto fora.
 *
 * `proporcao`: largura/altura do componente (número) ou { base, lg } quando a
 * área muda de forma a partir de 1024px (faixa de abertura).
 * O <img> cobre a área útil (object-cover): se a proporção real diferir um
 * pouco da pedida, o desenho é aparado rente à margem, nunca a ultrapassa.
 * `ajuste` "cobrir": miniaturas pequenas (player), sem margem.
 */

/** Versão do gerador: muda quando o desenho muda (o cache é imutável). */
const VERSAO_GRAFISMO = "2"

const fmt = (r: number) => String(Math.round(Math.min(4, Math.max(0.5, r)) * 20) / 20)

export function urlGrafismo(chave: string, proporcao = 1): string {
  const r = fmt(proporcao)
  return `/grafismo/${chave}${r === "1" ? "" : `.r${r}`}.m0.svg?v=${VERSAO_GRAFISMO}`
}

export function GrafismoDoppler({
  chave,
  ajuste = "conter",
  proporcao = 1,
  prioridade = false,
  className,
}: {
  chave: string
  ajuste?: "conter" | "cobrir"
  proporcao?: number | { base: number; lg: number }
  prioridade?: boolean
  className?: string
}) {
  const base = typeof proporcao === "number" ? proporcao : proporcao.base
  const lg = typeof proporcao === "number" ? null : proporcao.lg
  const img = (
    // eslint-disable-next-line @next/next/no-img-element -- SVG estático; next/image não otimiza SVG
    <img
      src={urlGrafismo(chave, base)}
      alt=""
      width={400}
      height={Math.round(400 / base)}
      loading={prioridade ? "eager" : "lazy"}
      fetchPriority={prioridade ? "high" : undefined}
      decoding="async"
      className="block size-full object-cover"
    />
  )
  return (
    <span
      data-slot="grafismo"
      data-ajuste={ajuste}
      aria-hidden="true"
      className={cn(
        "absolute inset-0 block bg-mist-100",
        ajuste === "cobrir" ? "p-0" : "p-[var(--grafismo-margem,1rem)]",
        className
      )}
    >
      {lg ? (
        <picture className="block size-full">
          <source media="(min-width: 1024px)" srcSet={urlGrafismo(chave, lg)} />
          {img}
        </picture>
      ) : (
        img
      )}
    </span>
  )
}
