/*
 * Envio da medição (ANL-01): fila em memória, lote a cada 15 s ou com 10
 * eventos, sendBeacon ao esconder a página, IndexedDB sem conexão.
 * Baixa só no primeiro evento (PERF-03); track.ts guarda o que chegar antes.
 */

import { medicaoDesligada, uuid } from "@/lib/analytics/track"

export type Ev = { event_id: string; nome: string; slug: string | null; em: string; props: unknown }

const URL_E = "/api/e"
let fila: Ev[] = []
let timer: ReturnType<typeof setTimeout> | undefined
let ligado = false

function sessao(): string {
  try {
    let id = sessionStorage.getItem("koru-sessao")
    if (!id) sessionStorage.setItem("koru-sessao", (id = uuid()))
    return id
  } catch {
    return uuid()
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
  // Opt-out depois do evento: o que ainda não saiu fica no aparelho.
  if (!fila.length || medicaoDesligada()) return void (fila = [])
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

/** Põe eventos na fila (os que chegaram antes deste módulo vêm juntos). */
export function receber(eventos: readonly Ev[]): void {
  if (!ligado) ligar()
  fila.push(...eventos)
  if (fila.length >= 10) esvaziar()
  else timer ??= setTimeout(esvaziar, 15000)
}
