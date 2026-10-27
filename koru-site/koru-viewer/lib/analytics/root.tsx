"use client"

/*
 * Montado uma vez em app/(viewer)/layout.tsx. Emite:
 * - page_viewed a cada rota (inclui navegação client-side), com host de
 *   referência e UTM só na entrada da sessão;
 * - heartbeat a cada 15 s ativos (aba visível + interação nos últimos 30 s,
 *   ou áudio tocando);
 * - web_vital (LCP, INP, CLS, FCP, TTFB).
 * Os eventos de leitura e áudio são da P2 (track() nos pontos da taxonomia).
 */

import { usePathname } from "next/navigation"
import { useReportWebVitals } from "next/web-vitals"
import { useEffect, useRef } from "react"
import { track } from "./track"

const VITAIS = new Set(["LCP", "INP", "CLS", "FCP", "TTFB"])
const SECOES = /^\/(livro|contos|biblia)\/[a-z0-9-]+$/

/** Chave do catálogo a partir da rota ("/contos/amara" → "contos/amara"). */
const slugDe = (path: string) => (SECOES.test(path) ? path.slice(1) : path === "/mundo" ? "mundo" : null)

function origem() {
  const q = new URLSearchParams(location.search)
  let ref: string | null = null
  try {
    const host = document.referrer ? new URL(document.referrer).host : ""
    ref = host && host !== location.host ? host : null
  } catch {}
  return {
    referrerHost: ref,
    utmSource: q.get("utm_source"),
    utmMedium: q.get("utm_medium"),
    utmCampaign: q.get("utm_campaign"),
  }
}

export function AnalyticsRoot() {
  const pathname = usePathname()
  const primeira = useRef(true)

  useReportWebVitals((m) => {
    if (VITAIS.has(m.name)) {
      track({
        nome: "web_vital",
        slug: slugDe(location.pathname),
        props: { nome: m.name as "LCP" | "INP" | "CLS" | "FCP" | "TTFB", valor: Math.round(m.value * 1000) / 1000 },
      })
    }
  })

  // page_viewed
  useEffect(() => {
    if (!pathname) return
    const o = primeira.current
      ? origem()
      : { referrerHost: null, utmSource: null, utmMedium: null, utmCampaign: null }
    primeira.current = false
    track({ nome: "page_viewed", slug: slugDe(pathname), props: { path: pathname, ...o } })
  }, [pathname])

  // heartbeat a cada 15 s ativos
  useEffect(() => {
    if (!pathname) return
    let ultima = Date.now()
    let ativos = 0
    const marcar = () => (ultima = Date.now())
    const eventos = ["scroll", "pointerdown", "keydown", "touchstart"] as const
    eventos.forEach((e) => addEventListener(e, marcar, { passive: true }))
    const tocando = () => Array.from(document.querySelectorAll("audio")).some((a) => !a.paused)
    const id = setInterval(() => {
      if (document.visibilityState !== "visible") return
      if (Date.now() - ultima > 30_000 && !tocando()) return
      ativos += 5
      if (ativos % 15 === 0) track({ nome: "heartbeat", slug: slugDe(pathname), props: { segundosAtivos: ativos } })
    }, 5_000)
    return () => {
      clearInterval(id)
      eventos.forEach((e) => removeEventListener(e, marcar))
    }
  }, [pathname])

  return null
}
