"use client"

import * as React from "react"
import dynamic from "next/dynamic"

/*
 * Medição montada depois da primeira pintura (PERF-01/02/03): o módulo de
 * AnalyticsRoot (web-vitals + track) sai do JS inicial e só é baixado quando
 * o navegador fica ocioso (no máximo 2 s depois da hidratação). Nada se perde:
 * os observadores de web-vitals leem as entradas com `buffered: true`
 * (LCP, FCP, CLS, TTFB) e o page_viewed sai no primeiro efeito do componente.
 */
const AnalyticsRoot = dynamic(() => import("./root").then((m) => m.AnalyticsRoot), { ssr: false })

export function AnalyticsTardio() {
  const [pronto, setPronto] = React.useState(false)
  React.useEffect(() => {
    if (typeof window.requestIdleCallback === "function") {
      const id = window.requestIdleCallback(() => setPronto(true), { timeout: 2000 })
      return () => window.cancelIdleCallback(id)
    }
    const t = window.setTimeout(() => setPronto(true), 1)
    return () => window.clearTimeout(t)
  }, [])
  return pronto ? <AnalyticsRoot /> : null
}
