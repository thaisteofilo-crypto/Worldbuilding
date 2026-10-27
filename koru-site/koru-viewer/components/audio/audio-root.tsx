"use client"

/*
 * Raiz do áudio (AUD-01), montada uma vez em app/(viewer)/layout.tsx, fora
 * de `children`: o <audio> sobrevive à navegação entre textos.
 * - Um único <audio preload="none">: nada é baixado antes do primeiro toque.
 * - Media Session ligada à faixa carregada (tela de bloqueio, fones).
 * - O mini-player chega por import dinâmico e só existe com algo tocando
 *   ou pausado. No desktop, na página da própria faixa, quem controla é o
 *   player do painel do sumário; o mini-player fica para as outras páginas.
 * - Enquanto o mini-player está aberto, --player-h vale 64px (flutuantes,
 *   toast e scroll-padding sobem) e um espaçador no fim da página garante
 *   que a última linha nunca fica coberta (MOB-02).
 */

import * as React from "react"
import dynamic from "next/dynamic"
import { useRouter } from "next/navigation"

import { ligarMediaSession, limparMediaSession } from "@/lib/audio/media-session"
import {
  buscar,
  irParaAnterior,
  irParaProxima,
  pausar,
  pular,
  registrarElemento,
  tocar,
  useAudio,
} from "@/components/audio/audio-store"
import { useDesktop } from "@/components/audio/use-desktop"

const MiniPlayer = dynamic(() => import("@/components/audio/mini-player").then((m) => m.MiniPlayer), {
  ssr: false,
})

export const ALTURA_PLAYER = 64

export function AudioRoot() {
  const ref = React.useRef<HTMLAudioElement>(null)
  const router = useRouter()
  const audio = useAudio()
  const desktop = useDesktop()

  React.useEffect(() => {
    const el = ref.current
    if (!el) return
    return registrarElemento(el, (href) => router.push(href))
  }, [router])

  const atual = audio.atual
  React.useEffect(() => {
    const el = ref.current
    if (!el || !atual) {
      limparMediaSession()
      return
    }
    return ligarMediaSession(
      el,
      { titulo: atual.obra.titulo, href: atual.obra.href },
      {
        tocar: () => tocar(),
        pausar,
        pular,
        buscar,
        proxima: atual.proxima?.faixa ? irParaProxima : null,
        anterior: atual.anterior?.faixa ? irParaAnterior : null,
      }
    )
  }, [atual])

  const naPropriaPagina = Boolean(atual && audio.pagina?.faixa.id === atual.faixa.id)
  const visivel = Boolean(atual && audio.estado !== "parado" && !(desktop && naPropriaPagina))

  React.useEffect(() => {
    document.documentElement.style.setProperty("--player-h", visivel ? `${ALTURA_PLAYER}px` : "0px")
  }, [visivel])

  return (
    <>
      {/* Sem legenda: a transcrição é o próprio texto da página. */}
      <audio ref={ref} preload="none" hidden />
      {visivel && (
        <>
          <div aria-hidden="true" className="h-[calc(64px+env(safe-area-inset-bottom))] bg-ink-soft" />
          <MiniPlayer />
        </>
      )}
    </>
  )
}
