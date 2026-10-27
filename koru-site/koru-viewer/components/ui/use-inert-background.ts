"use client"

import * as React from "react"

/*
 * Deixa o fundo `inert` enquanto um diálogo/sheet está aberto (A11Y-05).
 * O Radix já prende o foco e esconde o resto com aria-hidden; `inert` fecha
 * também o clique e a busca de texto no fundo. Restaura ao fechar.
 */
export function useInertBackground(ref: React.RefObject<HTMLElement | null>) {
  React.useEffect(() => {
    const el = ref.current
    if (!el) return
    let raiz: HTMLElement | null = el
    while (raiz && raiz.parentElement && raiz.parentElement !== document.body) {
      raiz = raiz.parentElement
    }
    if (!raiz || raiz.parentElement !== document.body) return

    const marcados: HTMLElement[] = []
    for (const filho of Array.from(document.body.children)) {
      if (!(filho instanceof HTMLElement) || filho === raiz) continue
      // Não mexe em outros portais Radix (toasts, outro diálogo aninhado).
      if (filho.hasAttribute("data-sonner-toaster") || filho.querySelector("[data-sonner-toaster]")) continue
      if (filho.hasAttribute("inert")) continue
      filho.setAttribute("inert", "")
      marcados.push(filho)
    }
    return () => {
      for (const filho of marcados) filho.removeAttribute("inert")
    }
  }, [ref])
}
