"use client"

/*
 * "Voltar ao texto" na ficha (MUN-01). Aparece quando a ficha foi aberta de
 * uma leitura (?de=/contos/amara). Se a leitura está logo atrás no
 * histórico, volta por ele: a Retomada devolve o mesmo parágrafo, na mesma
 * altura. Sem histórico (link aberto em nova aba), é um link comum.
 */

import { Suspense } from "react"
import Link from "next/link"
import { useSearchParams } from "next/navigation"
import { ArrowLeftIcon } from "@phosphor-icons/react"

import { lerVolta } from "@/lib/reading/progresso-local"

/** Só caminhos de leitura internos: /contos/x, /livro/x, /biblia/x. */
export function caminhoDeLeitura(de: string | string[] | null | undefined): string | null {
  const v = Array.isArray(de) ? de[0] : de
  return v && /^\/(contos|livro|biblia)\/[a-z0-9-]+$/.test(v) ? v : null
}

/*
 * HEU-02: o ?de= é lido no cliente para a ficha continuar estática
 * (dynamicParams = false responde 404 de verdade a um nome fora do catálogo).
 */
export function VoltarAoTexto({ de }: { de?: string | null }) {
  return (
    <Suspense fallback={null}>
      <VoltarDaUrl de={de ?? null} />
    </Suspense>
  )
}

function VoltarDaUrl({ de: deFixo }: { de: string | null }) {
  const busca = useSearchParams()
  const de = deFixo ?? caminhoDeLeitura(busca.get("de"))
  if (!de) return null
  return (
    <Link
      href={de}
      onClick={(e) => {
        if (window.history.length > 1 && lerVolta(de) && !e.metaKey && !e.ctrlKey && !e.shiftKey) {
          e.preventDefault()
          window.history.back()
        }
      }}
      className="inline-flex min-h-11 items-center gap-1.5 self-start font-sans text-ui underline underline-offset-4"
    >
      <ArrowLeftIcon aria-hidden="true" className="size-4" />
      Voltar ao texto
    </Link>
  )
}
