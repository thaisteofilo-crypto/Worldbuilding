"use client"

import * as React from "react"

import { track } from "@/lib/analytics/track"
import { assinarLeitura, lerEstadoLeitura, paragrafosDoTexto } from "@/lib/reading/observador-paragrafos"

/*
 * Eventos de leitura (ANL-01), a partir do mesmo observador de parágrafos:
 * - reading_started: 1 tela rolada ou 10 s ativos;
 * - reading_progressed: 25, 50 e 75%, pelo parágrafo mais distante visto;
 * - reading_completed: último parágrafo visto e ≥ 40% do tempo estimado
 *   ativo (rolar até o fim em segundos não conta como leitura).
 * Tempo ativo = aba visível e leitora mexendo nos últimos 30 s (ou áudio
 * tocando). O envio (lote, beacon, deduplicação) é da P6.
 */

const PALAVRAS_POR_MINUTO = 200
const INATIVO_MS = 30_000

export function useMedicaoLeitura(slug: string, ouvindo: () => boolean) {
  React.useEffect(() => {
    let ativos = 0
    let ultimoGesto = Date.now()
    let comecou = false
    let terminou = false
    const marcos = new Set<number>()

    const palavras = (document.querySelector('[data-slot="leitura-corpo"]')?.textContent ?? "")
      .split(/\s+/)
      .filter(Boolean).length
    const estimadoS = (palavras / PALAVRAS_POR_MINUTO) * 60

    const comecar = () => {
      if (comecou) return
      comecou = true
      track({ nome: "reading_started", slug, props: {} })
    }

    const avaliar = () => {
      const e = lerEstadoLeitura()
      if (e.slug !== slug || e.total === 0) return
      if (window.scrollY >= window.innerHeight) comecar()
      const fracao = (e.maisDistante + 1) / e.total
      for (const marco of [25, 50, 75] as const) {
        if (!marcos.has(marco) && fracao >= marco / 100) {
          marcos.add(marco)
          comecar()
          const p = paragrafosDoTexto()[e.maisDistante]
          track({
            nome: "reading_progressed",
            slug,
            props: { marco, paragrafo: (p?.id ?? `p-${e.maisDistante + 1}`) as `p-${number}` },
          })
        }
      }
      if (!terminou && e.maisDistante === e.total - 1 && ativos >= estimadoS * 0.4) {
        terminou = true
        track({ nome: "reading_completed", slug, props: { segundosAtivos: Math.round(ativos) } })
      }
    }

    const gesto = () => {
      ultimoGesto = Date.now()
    }
    const relogio = window.setInterval(() => {
      if (document.visibilityState !== "visible") return
      if (Date.now() - ultimoGesto > INATIVO_MS && !ouvindo()) return
      ativos += 1
      if (ativos >= 10) comecar()
      avaliar()
    }, 1000)

    const tirar = assinarLeitura(avaliar)
    const gestos = ["scroll", "pointerdown", "keydown", "touchstart"] as const
    gestos.forEach((g) => window.addEventListener(g, gesto, { passive: true }))
    return () => {
      tirar()
      window.clearInterval(relogio)
      gestos.forEach((g) => window.removeEventListener(g, gesto))
    }
  }, [slug, ouvindo])
}
