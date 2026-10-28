"use client"

import * as React from "react"
import { usePathname } from "next/navigation"

import { CHAVE_FONTE_LEITURA } from "./fonte-leitura-chave"

/*
 * PERF-02 + IDV-06: a Newsreader (130 KB) nunca troca na tela que já pintou.
 *
 * - Depois do load, no idle, o woff2 é baixado como uma FontFace à parte
 *   ("… Tardia", display swap) e só fica guardado. Nada muda na tela.
 * - Na próxima navegação pelo cliente, antes da pintura da página nova,
 *   --font-newsreader passa a apontar para ela. A página nova já nasce com a
 *   fonte; não há troca visível, então o CLS fica 0.
 * - Uma marca em localStorage avisa o script de app/layout.tsx que, nas
 *   próximas cargas completas, a fonte já está em cache: ele liga a face
 *   "optional" de lib/fonts.ts antes da primeira pintura.
 */

const FAMILIA_TARDIA = "Newsreader Tardia"

function urlDoArquivo(familia: string): string | null {
  for (const folha of Array.from(document.styleSheets)) {
    let regras: CSSRuleList
    try {
      regras = folha.cssRules
    } catch {
      continue
    }
    for (const regra of Array.from(regras)) {
      if (!(regra instanceof CSSFontFaceRule)) continue
      const nome = regra.style.getPropertyValue("font-family").trim().replace(/^['"]|['"]$/g, "")
      if (nome !== familia) continue
      const m = regra.style.getPropertyValue("src").match(/url\(["']?([^"')]+)["']?\)/)
      // O src vem relativo à folha (../media/…): resolve contra o href dela.
      if (m) return new URL(m[1], folha.href ?? document.baseURI).href
    }
  }
  return null
}

export function FonteLeituraTardia({ familia, fallback }: { familia: string; fallback: string }) {
  const pathname = usePathname()
  const pronta = React.useRef(false)
  const primeira = React.useRef(true)

  React.useEffect(() => {
    let vivo = true
    const carregar = () => {
      const url = urlDoArquivo(familia)
      if (!url || typeof FontFace === "undefined") return
      const face = new FontFace(FAMILIA_TARDIA, `url(${url}) format("woff2")`, {
        weight: "200 800",
        style: "normal",
        display: "swap",
      })
      face
        .load()
        .then((f) => {
          if (!vivo) return
          document.fonts.add(f)
          pronta.current = true
          try {
            window.localStorage.setItem(CHAVE_FONTE_LEITURA, "1")
          } catch {}
        })
        .catch(() => {})
    }
    const depois = () => {
      if (typeof window.requestIdleCallback === "function") window.requestIdleCallback(carregar, { timeout: 3000 })
      else window.setTimeout(carregar, 500)
    }
    if (document.readyState === "complete") depois()
    else window.addEventListener("load", depois, { once: true })
    return () => {
      vivo = false
      window.removeEventListener("load", depois)
    }
  }, [familia])

  // Navegação pelo cliente: troca antes da pintura da página nova.
  React.useLayoutEffect(() => {
    if (primeira.current) {
      primeira.current = false
      return
    }
    if (!pronta.current) return
    document.documentElement.style.setProperty("--font-newsreader", `"${FAMILIA_TARDIA}", ${fallback}`)
  }, [pathname, fallback])

  return null
}
