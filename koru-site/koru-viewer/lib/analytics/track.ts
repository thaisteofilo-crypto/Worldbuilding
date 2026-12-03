/*
 * Medição própria (ANL-01, ANL-02). ≤ 2 KB gzip, sem terceiros.
 * - Lote: fila em memória, envio a cada 15 s ou com 10 eventos.
 * - visibilitychange → hidden: sendBeacon (nunca unload).
 * - event_id UUID do cliente; o servidor deduplica.
 * - Sem conexão: o lote vai para IndexedDB e volta no evento "online".
 * - Opt-out (localStorage ou Global Privacy Control): nada sai do aparelho.
 * O envio mora em envio.ts e baixa no primeiro evento (PERF-03): aqui só o
 * registro do evento (id e hora do momento em que aconteceu) e o opt-out.
 */

import type { EventoParaTrack } from "@/lib/contracts"
import type { Ev } from "@/lib/analytics/envio"

const K_OPT = "koru-nao-medir"

const ls = (k: string, v?: string): string | null => {
  try {
    if (v !== undefined) localStorage.setItem(k, v)
    return localStorage.getItem(k)
  } catch {
    return null
  }
}

export const medicaoDesligada = () =>
  ls(K_OPT) === "1" || (navigator as Navigator & { globalPrivacyControl?: boolean }).globalPrivacyControl === true

type Envio = typeof import("@/lib/analytics/envio")
let envio: Envio | null = null
let pendentes: Ev[] = []
let carregando = false

function entregar(ev: Ev) {
  if (envio) return envio.receber([ev])
  pendentes.push(ev)
  if (carregando) return
  carregando = true
  import("@/lib/analytics/envio")
    .then((m) => {
      envio = m
      const lote = pendentes
      pendentes = []
      if (lote.length) m.receber(lote)
    })
    // Sem rede para o módulo: os eventos esperam e o próximo track tenta de novo.
    .catch(() => {
      carregando = false
    })
}

// crypto.randomUUID só existe em contexto seguro (https ou localhost). Pelo IP
// da rede local (http://192.168...) ele é undefined; getRandomValues não.
export function uuid(): string {
  if (typeof crypto.randomUUID === "function") return crypto.randomUUID()
  const b = crypto.getRandomValues(new Uint8Array(16))
  b[6] = (b[6] & 0x0f) | 0x40
  b[8] = (b[8] & 0x3f) | 0x80
  const h = Array.from(b, (x) => x.toString(16).padStart(2, "0")).join("")
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`
}

export function track(evento: EventoParaTrack): void {
  if (typeof window === "undefined" || medicaoDesligada()) return
  entregar({
    event_id: uuid(),
    nome: evento.nome,
    slug: evento.slug ?? null,
    em: new Date().toISOString(),
    props: evento.props,
  })
}

/** Liga/desliga a medição para esta leitora (ANL-02). */
export function definirOptOut(optOut: boolean): void {
  if (typeof window === "undefined") return
  ls(K_OPT, optOut ? "1" : "0")
  if (optOut) pendentes = []
  // Com conta, guarda também no perfil (sem conta o servidor responde 401).
  fetch("/api/auth/preferencias", {
    method: "PATCH",
    body: JSON.stringify({ analyticsOptOut: optOut }),
    headers: { "content-type": "application/json" },
  }).catch(() => {})
}
