"use client"

import * as React from "react"

/* Largura de desktop do leitor (≥ 992px, breakpoint `lg` do tema). */
const CONSULTA = "(min-width: 62rem)"

function assinar(f: () => void) {
  const mq = window.matchMedia(CONSULTA)
  mq.addEventListener("change", f)
  return () => mq.removeEventListener("change", f)
}

export function useDesktop(): boolean {
  return React.useSyncExternalStore(
    assinar,
    () => window.matchMedia(CONSULTA).matches,
    () => false
  )
}
