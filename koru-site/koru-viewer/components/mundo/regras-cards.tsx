"use client"

import * as React from "react"

import { Card } from "@/components/ui/card"
import { cn } from "@/lib/utils"

/*
 * As 13 regras da /mundo em cards escaneáveis (R7: M7-CRE-01..03).
 *
 * Anatomia fixa, igual nos 13: número (01–13, tabular, menor que o título)
 * na mesma coluna à esquerda; título em Inter Tight 300, sem ponto final;
 * quando o enunciado da regra tem uma segunda frase (ex.: a exceção da
 * Regra 06), ela vira o resumo de 1 linha logo abaixo, com ponto final.
 * Fundamento, consequência e cobertura ficam num <details> nativo, fechado
 * por padrão (1 toque em qualquer ponto do card, Enter ou Espaço; estado
 * anunciado pelo navegador). Sem linha de rótulo visível: o sinal + no
 * canto do título basta e a página encurta 13 linhas (M7-PAR-03).
 *
 * Nenhum texto novo: tudo vem das props, lidas de parte-06-regras.md. O
 * componente só separa a 1ª frase do enunciado e tira o ponto do título.
 *
 * /mundo#regra-NN: o card tem id estável e o detalhe abre ao chegar pelo
 * hash (no carregamento e em hashchange).
 */

export interface CampoRegra {
  rotulo: string
  texto: string
}

export interface RegraCard {
  numero: string
  titulo: string
  campos: CampoRegra[]
}

/* Resumo visível só até 140 caracteres; acima disso fica tudo no título. */
const RESUMO_MAX = 140

/** Separa a 1ª frase do enunciado (título) do resto (resumo), sem reescrever. */
function separarEnunciado(enunciado: string): { titulo: string; resumo: string | null } {
  const limpo = enunciado.trim()
  const m = /^(.+?[.!?])\s+(\p{Lu}.*)$/u.exec(limpo)
  if (m && m[2].length <= RESUMO_MAX) {
    const resumo = /[.!?]$/.test(m[2]) ? m[2] : `${m[2]}.`
    return { titulo: m[1].replace(/\.$/, ""), resumo }
  }
  return { titulo: limpo.replace(/\.$/, ""), resumo: null }
}

/** Rótulo do <summary> a partir dos próprios campos (≤ 3 palavras). */
function rotuloDetalhe(campos: CampoRegra[]): string {
  const nomes = [...new Set(campos.map((c) => c.rotulo.split(/\s+/)[0].toLowerCase()))]
  if (nomes.length === 0) return ""
  const frase =
    nomes.length === 1 ? nomes[0] : `${nomes.slice(0, -1).join(", ")} e ${nomes[nomes.length - 1]}`
  return frase.charAt(0).toUpperCase() + frase.slice(1)
}

/** Sem viúva: as 2 últimas palavras ficam juntas (espaço inseparável). */
export function semViuva(texto: string): string {
  return texto.replace(/\s+(\S+)\s*$/, " $1")
}

function idRegra(numero: string): string {
  return `regra-${numero.padStart(2, "0")}`
}

export function RegrasCards({ regras, className }: { regras: RegraCard[]; className?: string }) {
  const listaRef = React.useRef<HTMLOListElement>(null)

  // CRE-03: chegar por /mundo#regra-NN abre o detalhe daquela regra.
  React.useEffect(() => {
    function abrirPeloHash() {
      let alvo = ""
      try {
        alvo = decodeURIComponent(window.location.hash.slice(1))
      } catch {
        return
      }
      if (!/^regra-\d{2}$/.test(alvo)) return
      const detalhe = listaRef.current?.querySelector<HTMLDetailsElement>(`#${alvo} details`)
      if (detalhe) detalhe.open = true
    }
    abrirPeloHash()
    window.addEventListener("hashchange", abrirPeloHash)
    return () => window.removeEventListener("hashchange", abrirPeloHash)
  }, [])

  return (
    // role="list": o Safari tira a semântica de lista quando list-style é none.
    <ol
      ref={listaRef}
      role="list"
      className={cn("m-0! grid list-none grid-cols-1 gap-3 pl-0 hyphens-manual md:grid-cols-2", className)}
    >
      {regras.map((r) => {
        const { titulo, resumo } = separarEnunciado(r.titulo)
        const rotulo = rotuloDetalhe(r.campos)
        const n = Number.parseInt(r.numero, 10)
        return (
          <li key={r.numero} id={idRegra(r.numero)} className="m-0! scroll-mt-[calc(var(--header-h)+21px)]">
            <Card
              size="sm"
              className={cn(
                "relative h-full gap-0 bg-mist-100 motion-safe:transition-colors",
                // Fechado, o card inteiro abre o detalhe (área do summary estendida).
                rotulo && "has-[details:not([open])]:hover:bg-mist-200",
                "has-[summary:focus-visible]:outline-2 has-[summary:focus-visible]:outline-offset-2 has-[summary:focus-visible]:outline-ink"
              )}
            >
              <div className="grid grid-cols-[2ch_1fr_2.75rem] items-baseline gap-x-3 pl-3">
                <span aria-hidden="true" className="text-caption tabular-nums text-ink">
                  {r.numero.padStart(2, "0")}
                </span>
                <h3 className="m-0! font-display text-read font-light text-balance text-ink">
                  <span className="sr-only">{`Regra ${Number.isNaN(n) ? r.numero : n}, `}</span>
                  {semViuva(titulo)}
                </h3>
                {resumo && <p className="col-start-2 mt-1 mb-0! text-ui text-pretty! text-ink">{semViuva(resumo)}</p>}
              </div>

              {rotulo && (
                <details className="group/regra">
                  {/* Fechado, o summary cobre o card inteiro (1 toque em qualquer ponto) e
                      mostra só o sinal + no canto do título; aberto, encolhe para o sinal −
                      e libera o texto. O rótulo (≤ 3 palavras) vai para o leitor de tela. */}
                  <summary
                    className={cn(
                      "absolute inset-0 cursor-pointer list-none rounded-md focus-visible:outline-none [&::-webkit-details-marker]:hidden",
                      "group-open/regra:inset-auto group-open/regra:top-1 group-open/regra:right-1 group-open/regra:size-11 group-open/regra:rounded-full group-open/regra:hover:bg-mist-200"
                    )}
                  >
                    <span
                      aria-hidden="true"
                      className="absolute top-1 right-1 flex size-11 items-center justify-center text-obra font-light text-ink group-open/regra:inset-0 before:content-['+'] group-open/regra:before:content-['−']"
                    />
                    <span className="sr-only">{rotulo}</span>
                  </summary>
                  <dl className="m-0! grid gap-3 px-3 pt-3 pb-1">
                    {r.campos.map((c) => (
                      <div key={c.rotulo}>
                        <dt className="text-ui font-semibold text-ink">{c.rotulo}</dt>
                        <dd className="m-0 text-ui text-pretty! text-ink">{c.texto}</dd>
                      </div>
                    ))}
                  </dl>
                </details>
              )}
            </Card>
          </li>
        )
      })}
    </ol>
  )
}
