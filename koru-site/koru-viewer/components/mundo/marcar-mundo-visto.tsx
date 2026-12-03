"use client"

import * as React from "react"
import { CHAVE_VISTO } from "@/components/mundo/chaves"

/*
 * Marca que a pessoa já passou pelo Mundo (some a dica nas leituras).
 * Arquivo próprio (PERF-03): /mundo não leva a dica para o JS dela.
 *
 * Também acerta a âncora (MUN-01): vindo de "Ver os personagens"
 * (/mundo#personagens), o Next rola até a âncora ainda no esqueleto do
 * loading.tsx, e o conteúdo real chega com outra altura. Quando a página
 * monta, a âncora é levada de novo ao topo, sem animação (é correção de
 * posição, não movimento).
 */
export function MarcarMundoVisto() {
  React.useEffect(() => {
    try {
      window.localStorage.setItem(CHAVE_VISTO, "1")
    } catch {
      // sem armazenamento: a dica segue aparecendo, sem prejuízo.
    }
    const id = decodeURIComponent(window.location.hash.slice(1))
    if (id) document.getElementById(id)?.scrollIntoView({ block: "start", behavior: "instant" })
  }, [])
  return null
}
