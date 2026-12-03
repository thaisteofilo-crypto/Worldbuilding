"use client"

import * as React from "react"

/*
 * Deixa o fundo `inert` enquanto um diálogo/sheet está aberto (A11Y-05).
 * O Radix já prende o foco e esconde o resto com aria-hidden; `inert` fecha
 * também o clique e a busca de texto no fundo.
 *
 * Devolve um ref callback: o Content do Radix monta depois (Presence), então
 * o efeito depende do elemento montado, não de um RefObject estático.
 *
 * - Solta o fundo assim que o Content passa a data-state="closed" (início da
 *   saída), não só na desmontagem: durante os 150–200ms da saída a página já
 *   responde, e reabrir no meio volta a marcar.
 * - Contagem por elemento: dois overlays que se cruzam (um saindo, outro
 *   entrando; diálogo aninhado) não soltam o fundo um do outro. Elemento que
 *   já era `inert` por conta própria (ex.: slide fora da vez do carrossel)
 *   não é tocado nem solto.
 * - Não marca: o próprio portal, o véu (o Radix monta véu e conteúdo em
 *   portais irmãos), as guardas de foco do Radix, o Toaster (Alt+T continua
 *   levando aos avisos) e scripts/estilos.
 */

const contagem = new Map<HTMLElement, number>()

function ignorar(filho: HTMLElement): boolean {
  if (/^(SCRIPT|STYLE|LINK|TEMPLATE|NOSCRIPT)$/.test(filho.tagName)) return true
  if (filho.matches("[data-radix-focus-guard], [data-koru-overlay], [data-slot$='-overlay']")) return true
  return filho.hasAttribute("data-sonner-toaster") || filho.querySelector("[data-sonner-toaster]") !== null
}

function marcar(el: HTMLElement): HTMLElement[] {
  let raiz: HTMLElement = el
  while (raiz.parentElement && raiz.parentElement !== document.body) raiz = raiz.parentElement
  if (raiz.parentElement !== document.body) return []

  const marcados: HTMLElement[] = []
  for (const filho of Array.from(document.body.children)) {
    if (!(filho instanceof HTMLElement) || filho === raiz || ignorar(filho)) continue
    const n = contagem.get(filho)
    if (n === undefined) {
      if (filho.hasAttribute("inert")) continue
      filho.setAttribute("inert", "")
    }
    contagem.set(filho, (n ?? 0) + 1)
    marcados.push(filho)
  }
  return marcados
}

function soltar(marcados: HTMLElement[]) {
  for (const filho of marcados) {
    const n = (contagem.get(filho) ?? 1) - 1
    if (n > 0) {
      contagem.set(filho, n)
    } else {
      contagem.delete(filho)
      filho.removeAttribute("inert")
    }
  }
}

export function useInertBackground<T extends HTMLElement = HTMLElement>(
  encaminhado?: React.Ref<T>,
): (el: T | null) => void {
  const [el, setEl] = React.useState<T | null>(null)

  const refCallback = React.useCallback(
    (no: T | null) => {
      setEl(no)
      if (typeof encaminhado === "function") encaminhado(no)
      else if (encaminhado) Reflect.set(encaminhado, "current", no)
    },
    [encaminhado],
  )

  React.useEffect(() => {
    if (!el) return
    let marcados: HTMLElement[] | null = null
    const sincronizar = () => {
      const fechando = el.getAttribute("data-state") === "closed"
      if (fechando && marcados) {
        soltar(marcados)
        marcados = null
      } else if (!fechando && !marcados) {
        marcados = marcar(el)
      }
    }
    sincronizar()
    const observador = new MutationObserver(sincronizar)
    observador.observe(el, { attributes: true, attributeFilter: ["data-state"] })
    return () => {
      observador.disconnect()
      if (marcados) soltar(marcados)
    }
  }, [el])

  return refCallback
}
