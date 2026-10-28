"use client"

/*
 * Aviso de medição (P4, ANL-02): 2 frases sem jargão e o controle para
 * desligar. Quem grava a preferência (cookie, perfil) é a P6, pelo contrato
 * `definirOptOut()`; aqui só guardamos o estado do controle neste aparelho.
 */

import * as React from "react"

import { definirOptOut } from "@/lib/analytics/track"

const CHAVE = "koru:medicao-desligada"

function ler(): boolean {
  try {
    return window.localStorage.getItem(CHAVE) === "1"
  } catch {
    return false
  }
}

export function AvisoMedicao() {
  const [desligada, setDesligada] = React.useState(false)

  React.useEffect(() => {
    // Lê depois de montar para não divergir do HTML do servidor.
    const id = requestAnimationFrame(() => setDesligada(ler()))
    return () => cancelAnimationFrame(id)
  }, [])

  function mudar(v: boolean) {
    setDesligada(v)
    try {
      window.localStorage.setItem(CHAVE, v ? "1" : "0")
    } catch {}
    definirOptOut(v)
  }

  return (
    <section aria-labelledby="medicao-titulo" className="mt-12 border-t border-ink pt-5">
      <h2 id="medicao-titulo" className="text-ui font-bold">
        Sobre a medição
      </h2>
      <p className="mt-2 text-ui">
        Contamos as leituras sem guardar quem você é, só para saber quais histórias chegam até o fim. Se preferir, desligue
        aqui.
      </p>
      <label className="mt-3 flex min-h-11 cursor-pointer items-center gap-3 text-ui font-medium">
        <span className="-ml-2.5 inline-flex size-11 shrink-0 items-center justify-center">
        <input
          type="checkbox"
          checked={desligada}
          onChange={(e) => mudar(e.target.checked)}
          className="size-6 shrink-0 cursor-pointer accent-ink"
        />
        </span>
        Não contar minhas leituras
      </label>
    </section>
  )
}
