/*
 * Medição própria (ANL-01, ANL-02). ≤ 2 KB gzip, sem terceiros.
 * - Lote: fila em memória, envio a cada 15 s ou com 10 eventos.
 * - visibilitychange → hidden: sendBeacon (nunca unload).
 * - event_id UUID do cliente; o servidor deduplica.
 * - Sem conexão: o lote vai para IndexedDB e volta no evento "online".
 * - Opt-out (localStorage ou Global Privacy Control): nada sai do aparelho.
 */

import type { EventoParaTrack } from "@/lib/contracts"

type Ev = { event_id: string; nome: string; slug: string | null; em: string; props: unknown }

const URL_E = "/api/e"
const K_OPT = "koru-nao-medir"
let fila: Ev[] = []
let timer: ReturnType<typeof setTimeout> | undefined
let ligado = false

const ls = (k: string, v?: string): string | null => {
  try {
    if (v !== undefined) localStorage.setItem(k, v)
    return localStorage.getItem(k)
  } catch {
    return null
  }
}

const desligado = () =>
  ls(K_OPT) === "1" || (navigator as Navigator & { globalPrivacyControl?: boolean }).globalPrivacyControl === true

function sessao(): string {
  try {
    let id = sessionStorage.getItem("koru-sessao")
    if (!id) sessionStorage.setItem("koru-sessao", (id = crypto.randomUUID()))
    return id
  } catch {
    return crypto.randomUUID()
  }
}

/* IndexedDB mínimo: uma store com lotes pendentes. */
function idb(modo: IDBTransactionMode, f: (s: IDBObjectStore) => void) {
  try {
    const r = indexedDB.open("koru", 1)
    r.onupgradeneeded = () => r.result.createObjectStore("fila", { autoIncrement: true })
    r.onsuccess = () => f(r.result.transaction("fila", modo).objectStore("fila"))
  } catch {}
}

const guardar = (lote: Ev[]) => idb("readwrite", (s) => s.add(lote))

function reenviar() {
  idb("readwrite", (s) => {
    const r = s.getAll()
    r.onsuccess = () => {
      s.clear()
      for (const lote of r.result as Ev[][]) enviar(lote, false)
    }
  })
}

function enviar(lote: Ev[], beacon: boolean) {
  if (!navigator.onLine) return guardar(lote)
  const corpo = JSON.stringify({ sessao: sessao(), eventos: lote })
  if (beacon && navigator.sendBeacon?.(URL_E, new Blob([corpo], { type: "application/json" }))) return
  fetch(URL_E, { method: "POST", body: corpo, keepalive: true, headers: { "content-type": "application/json" } })
    .then((r) => {
      if (r.status >= 500) guardar(lote)
    })
    .catch(() => guardar(lote))
}

function esvaziar(beacon = false) {
  clearTimeout(timer)
  timer = undefined
  if (!fila.length) return
  const lote = fila
  fila = []
  enviar(lote, beacon)
}

function ligar() {
  ligado = true
  addEventListener("visibilitychange", () => document.visibilityState === "hidden" && esvaziar(true))
  addEventListener("online", reenviar)
  reenviar()
}

export function track(evento: EventoParaTrack): void {
  if (typeof window === "undefined" || desligado()) return
  if (!ligado) ligar()
  fila.push({
    event_id: crypto.randomUUID(),
    nome: evento.nome,
    slug: evento.slug ?? null,
    em: new Date().toISOString(),
    props: evento.props,
  })
  if (fila.length >= 10) esvaziar()
  else timer ??= setTimeout(esvaziar, 15000)
}

/** Liga/desliga a medição para esta leitora (ANL-02). */
export function definirOptOut(optOut: boolean): void {
  if (typeof window === "undefined") return
  ls(K_OPT, optOut ? "1" : "0")
  if (optOut) fila = []
  // Com conta, guarda também no perfil (sem conta o servidor responde 401).
  fetch("/api/auth/preferencias", {
    method: "PATCH",
    body: JSON.stringify({ analyticsOptOut: optOut }),
    headers: { "content-type": "application/json" },
  }).catch(() => {})
}

/** Estado atual do opt-out neste aparelho. */
export function medicaoDesligada(): boolean {
  return typeof window !== "undefined" && desligado()
}
