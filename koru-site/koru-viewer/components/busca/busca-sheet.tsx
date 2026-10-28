"use client"

/*
 * Busca em diálogo (P4, MUN-06): aberta pelo atalho "/" ou Ctrl+K (⌘K) em
 * qualquer tela que tenha o cabeçalho. No celular ocupa a tela inteira com
 * altura em dvh (o teclado virtual não cobre o campo); a partir de 768px é
 * um painel no topo. Diálogo Radix: foco preso, Esc fecha, foco volta.
 * O atalho não age quando a leitora está digitando num campo.
 */

import * as React from "react"
import dynamic from "next/dynamic"

/* PERF-03: o diálogo (Radix + campo + resultados) só baixa na primeira abertura. */
const BuscaSheet = dynamic(() => import("@/components/busca/busca-dialogo").then((m) => m.BuscaSheet), {
  ssr: false,
})

function estaDigitando(alvo: EventTarget | null): boolean {
  if (!(alvo instanceof HTMLElement)) return false
  if (alvo.isContentEditable) return true
  const tag = alvo.tagName
  return tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT"
}

/** Atalhos "/" e Ctrl+K (⌘K) para abrir a busca. */
function useAtalhoBusca(abrir: () => void) {
  React.useEffect(() => {
    function aoTeclar(e: KeyboardEvent) {
      if (e.defaultPrevented) return
      const k = e.key.toLowerCase()
      if ((e.ctrlKey || e.metaKey) && !e.altKey && k === "k") {
        e.preventDefault()
        abrir()
        return
      }
      if (e.key === "/" && !e.ctrlKey && !e.metaKey && !e.altKey && !estaDigitando(e.target)) {
        e.preventDefault()
        abrir()
      }
    }
    document.addEventListener("keydown", aoTeclar)
    return () => document.removeEventListener("keydown", aoTeclar)
  }, [abrir])
}

/** Abre a busca de qualquer lugar (ex.: "Buscar" do cabeçalho). */
export function abrirBusca() {
  window.dispatchEvent(new Event("koru:busca"))
}

/** Diálogo de busca já ligado aos atalhos. Montado pelo cabeçalho. */
export function BuscaGlobal() {
  const [aberto, setAberto] = React.useState(false)
  // Monta na primeira abertura e fica montado (o fechamento anima e devolve o foco).
  const [usada, setUsada] = React.useState(false)
  const origem = React.useRef<HTMLElement | null>(null)
  const abrir = React.useCallback(() => {
    origem.current = document.activeElement instanceof HTMLElement ? document.activeElement : null
    setUsada(true)
    setAberto(true)
  }, [])
  useAtalhoBusca(abrir)
  React.useEffect(() => {
    window.addEventListener("koru:busca", abrir)
    return () => window.removeEventListener("koru:busca", abrir)
  }, [abrir])
  if (!usada) return null
  return <BuscaSheet aberto={aberto} aoMudar={setAberto} origemRef={origem} />
}
