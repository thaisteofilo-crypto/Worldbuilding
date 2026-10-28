"use client"

import * as React from "react"

/*
 * Deixa o fundo `inert` enquanto um diálogo/sheet está aberto (A11Y-05).
 * O Radix já prende o foco e esconde o resto com aria-hidden; `inert` fecha
 * também o clique e a busca de texto no fundo. Restaura ao fechar.
 *
 * Devolve um ref callback: o Content do Radix monta depois (Presence), então
 * o efeito depende do elemento montado, não de um RefObject estático.
 */
export function useInertBackground<T extends HTMLElement = HTMLElement>(
  encaminhado?: React.Ref<T>,
): (el: T | null) => void {
  const [el, setEl] = React.useState<T | null>(null)

  const refCallback = React.useCallback(
    (no: T | null) => {
      setEl(no)
      if (typeof encaminhado === "function") encaminhado(no)
      else if (encaminhado) (encaminhado as React.MutableRefObject<T | null>).current = no
    },
    [encaminhado],
  )

  React.useEffect(() => {
    if (!el) return
    let raiz: HTMLElement | null = el
    while (raiz && raiz.parentElement && raiz.parentElement !== document.body) {
      raiz = raiz.parentElement
    }
    if (!raiz || raiz.parentElement !== document.body) return

    const marcados: HTMLElement[] = []
    for (const filho of Array.from(document.body.children)) {
      if (!(filho instanceof HTMLElement) || filho === raiz) continue
      // Não mexe em outros portais Radix (toasts, outro diálogo aninhado) nem em scripts.
      if (filho.tagName === "SCRIPT" || filho.tagName === "STYLE") continue
      if (filho.hasAttribute("data-sonner-toaster") || filho.querySelector("[data-sonner-toaster]")) continue
      if (filho.hasAttribute("inert")) continue
      filho.setAttribute("inert", "")
      marcados.push(filho)
    }
    return () => {
      for (const filho of marcados) filho.removeAttribute("inert")
    }
  }, [el])

  return refCallback
}
