"use client"

/*
 * Aviso de medição (P4, ANL-02): 2 frases sem jargão e o controle para
 * desligar. Quem grava a preferência (cookie, perfil) é a P6, pelo contrato
 * `definirOptOut()`; aqui só guardamos o estado do controle neste aparelho.
 */

import * as React from "react"
import { Checkbox } from "@/components/ui/checkbox"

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
      <h2 id="medicao-titulo" className="font-sans text-ui font-bold">
        Sobre a medição
      </h2>
      <p className="mt-2 text-ui">
        Contamos as leituras sem guardar quem você é, só para saber quais histórias chegam até o fim. Se preferir, desligue
        aqui.
      </p>
      <Checkbox
        className="mt-3"
        checked={desligada}
        onChange={(e) => mudar(e.target.checked)}
        rotulo="Não contar minhas leituras"
      />
    </section>
  )
}
