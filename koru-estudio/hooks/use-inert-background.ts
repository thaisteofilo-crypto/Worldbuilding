"use client"

import * as React from "react"

/*
 * Deixa o fundo `inert` enquanto um diálogo, sheet ou gaveta está aberto.
 * O Radix já prende o foco e esconde o resto com aria-hidden; `inert` fecha
 * também o clique e a busca de texto no fundo.
 *
 * Devolve um ref callback: o Content do Radix monta depois (Presence), então
 * o efeito depende do elemento montado, não de um RefObject estático.
 *
 * - Solta o fundo assim que o Content passa a data-state="closed" (início da
 *   saída), não só na desmontagem: durante a saída a página já responde, e
 *   reabrir no meio volta a marcar.
 * - Contagem por elemento: dois overlays que se cruzam (um saindo, outro
 *   entrando; diálogo aninhado) não soltam o fundo um do outro. Elemento que
 *   já era `inert` por conta própria (ex.: slide fora da vez do carrossel)
 *   não é tocado nem solto.
 * - Não marca: o próprio portal, o véu (o Radix monta véu e conteúdo em
 *   portais irmãos), as guardas de foco do Radix, o Toaster (Alt+T continua
 *   levando aos avisos) e scripts/estilos.
 */

const counts = new Map<HTMLElement, number>()

function shouldIgnore(child: HTMLElement): boolean {
  if (/^(SCRIPT|STYLE|LINK|TEMPLATE|NOSCRIPT)$/.test(child.tagName)) return true
  if (child.matches("[data-radix-focus-guard], [data-motion='overlay'], [data-slot$='-overlay']")) return true
  return child.hasAttribute("data-sonner-toaster") || child.querySelector("[data-sonner-toaster]") !== null
}

function mark(el: HTMLElement): HTMLElement[] {
  let root: HTMLElement = el
  while (root.parentElement && root.parentElement !== document.body) root = root.parentElement
  if (root.parentElement !== document.body) return []

  const marked: HTMLElement[] = []
  for (const child of Array.from(document.body.children)) {
    if (!(child instanceof HTMLElement) || child === root || shouldIgnore(child)) continue
    const count = counts.get(child)
    if (count === undefined) {
      if (child.hasAttribute("inert")) continue
      child.setAttribute("inert", "")
    }
    counts.set(child, (count ?? 0) + 1)
    marked.push(child)
  }
  return marked
}

function release(marked: HTMLElement[]) {
  for (const child of marked) {
    const count = (counts.get(child) ?? 1) - 1
    if (count > 0) {
      counts.set(child, count)
    } else {
      counts.delete(child)
      child.removeAttribute("inert")
    }
  }
}

/** `forwardedRef` é o ref do consumidor do componente; é preservado. */
export function useInertBackground<T extends HTMLElement = HTMLElement>(
  forwardedRef?: React.Ref<T>,
): (el: T | null) => void {
  const [el, setEl] = React.useState<T | null>(null)

  const refCallback = React.useCallback(
    (node: T | null) => {
      setEl(node)
      if (typeof forwardedRef === "function") forwardedRef(node)
      else if (forwardedRef) Reflect.set(forwardedRef, "current", node)
    },
    [forwardedRef],
  )

  React.useEffect(() => {
    if (!el) return
    let marked: HTMLElement[] | null = null
    const sync = () => {
      const closing = el.getAttribute("data-state") === "closed"
      if (closing && marked) {
        release(marked)
        marked = null
      } else if (!closing && !marked) {
        marked = mark(el)
      }
    }
    sync()
    const observer = new MutationObserver(sync)
    observer.observe(el, { attributes: true, attributeFilter: ["data-state"] })
    return () => {
      observer.disconnect()
      if (marked) release(marked)
    }
  }, [el])

  return refCallback
}
