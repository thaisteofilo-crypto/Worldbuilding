"use client"

import * as React from "react"
import dynamic from "next/dynamic"

/*
 * PERF-03 (ciclo 2): a raiz do áudio (store, Media Session, <audio>) sai do
 * JS da primeira carga. Monta no primeiro gesto da leitora ou quando o
 * navegador fica ocioso (no máximo 2 s depois da hidratação), o que vier
 * antes. O <audio preload="none"> não baixava nada antes do toque, então
 * nada muda para quem ouve; e nenhuma obra tem narração ainda ("Áudio em
 * breve").
 */
const AudioRoot = dynamic(() => import("./audio-root").then((m) => m.AudioRoot), { ssr: false })

const GESTOS = ["pointerdown", "keydown", "touchstart"] as const

export function AudioTardio() {
  const [pronto, setPronto] = React.useState(false)
  React.useEffect(() => {
    const ligar = () => setPronto(true)
    for (const g of GESTOS) window.addEventListener(g, ligar, { once: true, passive: true })
    let idle = 0
    let timer = 0
    if (typeof window.requestIdleCallback === "function") idle = window.requestIdleCallback(ligar, { timeout: 2000 })
    else timer = window.setTimeout(ligar, 1)
    return () => {
      for (const g of GESTOS) window.removeEventListener(g, ligar)
      if (idle) window.cancelIdleCallback(idle)
      window.clearTimeout(timer)
    }
  }, [])
  return pronto ? <AudioRoot /> : null
}
