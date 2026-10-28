"use client"

/*
 * "Sempre começar pelo Mundo". Na primeira visita (sem progresso salvo e sem
 * ter passado pelo Mundo), as leituras de livro e contos sugerem começar pelas
 * regras. Uma linha, sem bloquear a leitura; some depois que a pessoa abre o
 * Mundo ou salva qualquer progresso.
 *
 * IDV-06 (CLS = 0): a dica vem no HTML do servidor e um script inline, logo
 * depois dela, a esconde antes da primeira pintura quando não é a primeira
 * visita. Nada monta depois e empurra título e corpo.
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

// Mesma regra de primeiraVisita, rodando antes da hidratação.
const SCRIPT_ESCONDER = `(function(){try{var s=document.currentScript,p=s&&s.previousElementSibling;if(!p)return;var l=window.localStorage,m=1;if(l.getItem(${JSON.stringify(CHAVE_VISTO)}))m=0;else{var b=l.getItem(${JSON.stringify(CHAVE_PROGRESSO)});if(b){var o=JSON.parse(b);m=!o||typeof o!=="object"||Object.keys(o).length===0?1:0}}if(!m)p.hidden=true}catch(e){var q=document.currentScript;q&&q.previousElementSibling&&(q.previousElementSibling.hidden=true)}})()`

const semInscricao = () => () => {}

export function DicaMundo() {
  // Servidor e hidratação: visível (o script já escondeu se for o caso).
  // Navegação no cliente: lê o armazenamento direto, sem piscar.
  const mostrar = React.useSyncExternalStore(semInscricao, primeiraVisita, () => true)
  return (
    <>
      <p data-slot="dica-mundo" className="mb-5 text-ui" hidden={!mostrar} suppressHydrationWarning>
        <Link href="/mundo" className="inline-flex min-h-11 items-center gap-2 font-medium underline underline-offset-4">
          Comece pelo Mundo
          <ArrowRightIcon aria-hidden="true" className="size-4" />
        </Link>
        <span className="ml-2">Leia as regras antes das obras.</span>
      </p>
      <script dangerouslySetInnerHTML={{ __html: SCRIPT_ESCONDER }} />
    </>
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
