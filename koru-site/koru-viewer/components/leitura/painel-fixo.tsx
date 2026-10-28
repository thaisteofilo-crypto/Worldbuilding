"use client"

import * as React from "react"

/*
 * Contêiner do painel lateral (LEI-06): nunca rola por dentro. Fica fixo
 * (sticky) só quando cabe na janela; se o sumário for maior que a janela
 * (bíblia, glossários), acompanha a rolagem do documento como o texto.
 */
export function PainelFixo({ children }: { children: React.ReactNode }) {
  const ref = React.useRef<HTMLDivElement>(null)
  const [cabe, setCabe] = React.useState(true)

  React.useEffect(() => {
    const el = ref.current
    if (!el) return
    const medir = () => {
      const topo = parseFloat(getComputedStyle(el).top) || 0
      const player = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--player-h")) || 0
      setCabe(el.offsetHeight + topo + player + 21 <= window.innerHeight)
    }
    medir()
    const obs = new ResizeObserver(medir)
    obs.observe(el)
    window.addEventListener("resize", medir)
    return () => {
      obs.disconnect()
      window.removeEventListener("resize", medir)
    }
  }, [])

  return (
    <div
      ref={ref}
      data-slot="painel-leitura"
      data-fixo={cabe ? "" : undefined}
      className={
        (cabe ? "sticky " : "relative ") +
        "top-[calc(var(--header-h)+env(safe-area-inset-top)+21px)] rounded-md border border-mist-200 bg-mist-100 px-5 pb-3 pt-4"
      }
    >
      {children}
    </div>
  )
}
