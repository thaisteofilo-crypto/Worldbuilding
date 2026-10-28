"use client"

/*
 * "Voltar ao texto" na ficha (MUN-01). Aparece quando a ficha foi aberta de
 * uma leitura (?de=/contos/amara). Se a leitura está logo atrás no
 * histórico, volta por ele: a Retomada devolve o mesmo parágrafo, na mesma
 * altura. Sem histórico (link aberto em nova aba), é um link comum.
 */

import Link from "next/link"
import { ArrowLeftIcon } from "@phosphor-icons/react"

import { lerVolta } from "@/lib/reading/progresso-local"

export function VoltarAoTexto({ de }: { de: string }) {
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
