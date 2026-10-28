"use client"

/*
 * "Sempre começar pelo Mundo". Na primeira visita (sem progresso salvo e sem
 * ter passado pelo Mundo), as leituras de livro e contos sugerem começar pelas
 * regras. Uma linha, sem bloquear a leitura; some depois que a pessoa abre o
 * Mundo ou salva qualquer progresso.
 */

import * as React from "react"
import Link from "next/link"
import { ArrowRightIcon } from "@phosphor-icons/react"

const CHAVE_PROGRESSO = "koru:leitura:v1"
const CHAVE_VISTO = "koru:mundo:visto"

function primeiraVisita(): boolean {
  try {
    if (window.localStorage.getItem(CHAVE_VISTO)) return false
    const bruto = window.localStorage.getItem(CHAVE_PROGRESSO)
    if (!bruto) return true
    const mapa = JSON.parse(bruto) as unknown
    return !mapa || typeof mapa !== "object" || Object.keys(mapa).length === 0
  } catch {
    return false
  }
}

export function DicaMundo() {
  const [mostrar, setMostrar] = React.useState(false)
  React.useEffect(() => setMostrar(primeiraVisita()), [])
  if (!mostrar) return null
  return (
    <p data-slot="dica-mundo" className="mb-5 text-ui">
      <Link href="/mundo" className="inline-flex min-h-11 items-center gap-2 font-medium underline underline-offset-4">
        Comece pelo Mundo
        <ArrowRightIcon aria-hidden="true" className="size-4" />
      </Link>
      <span className="ml-2">Leia as regras antes das obras.</span>
    </p>
  )
}

/** Marca que a pessoa já passou pelo Mundo (some a dica nas leituras). */
export function MarcarMundoVisto() {
  React.useEffect(() => {
    try {
      window.localStorage.setItem(CHAVE_VISTO, "1")
    } catch {
      // sem armazenamento: a dica segue aparecendo, sem prejuízo.
    }
  }, [])
  return null
}
