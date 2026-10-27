/*
 * Leitura do progresso salvo no aparelho, só para a home (P1).
 *
 * Quem grava é a página de leitura (P2, lib/reading/progresso-local.ts).
 * Para não depender do nome exato da chave, a home lê com tolerância:
 * qualquer chave do localStorage que comece com "koru" e guarde um objeto
 * no formato de `ProgressoLeitura` (lib/contracts.ts), uma lista deles ou um
 * mapa slug → progresso. A chave recomendada é `koru:progresso:<slug>`.
 * Também entende o legado `koru-last-read` / `koru-reading-pos` (rota → %).
 *
 * Regras de LEI-02: abaixo de 3% não há o que retomar; a partir de 95% a obra
 * conta como lida e a retomada passa para a próxima obra do catálogo.
 */

import { useSyncExternalStore } from "react"

import { obraPorSlug } from "@/lib/navigation"

export const LIMIAR_INICIO = 0.03
export const LIMIAR_LIDO = 0.95

export interface ProgressoSalvo {
  /** Chave do catálogo ("contos/amara"). */
  slug: string
  /** Âncora "p-N" do parágrafo, quando conhecida. */
  paragrafo: string | null
  /** Fração lida, 0–1. */
  pct: number
  /** Instante da gravação em ms (0 quando desconhecido). */
  em: number
}

function numero(v: unknown): number | null {
  if (typeof v === "number" && Number.isFinite(v)) return v
  if (typeof v === "string" && v.trim() !== "" && Number.isFinite(Number(v))) return Number(v)
  return null
}

function instante(v: unknown): number {
  if (typeof v === "number" && Number.isFinite(v)) return v
  if (typeof v === "string") {
    const t = Date.parse(v)
    if (Number.isFinite(t)) return t
  }
  return 0
}

/** Normaliza slug ou rota para a chave do catálogo; null se não for obra. */
function chaveDoCatalogo(v: unknown): string | null {
  if (typeof v !== "string" || !v) return null
  const limpo = v.split("#")[0].split("?")[0].replace(/\/+$/, "")
  const obra = obraPorSlug(limpo) ?? obraPorSlug(limpo.replace(/^\//, "")) ?? obraPorSlug(`/${limpo}`)
  return obra ? obra.slug : null
}

function normalizar(valor: unknown, slugDaChave: string | null): ProgressoSalvo | null {
  if (!valor || typeof valor !== "object" || Array.isArray(valor)) return null
  const o = valor as Record<string, unknown>
  const slug = chaveDoCatalogo(o.slug ?? o.rota ?? o.path ?? o.href) ?? slugDaChave
  if (!slug) return null
  let pct = numero(o.pct ?? o.porcentagem ?? o.progresso ?? o.percent)
  if (pct === null) return null
  if (pct > 100 || pct < 0) return null
  if (pct > 1) pct = pct / 100
  pct = Math.min(1, Math.max(0, pct))
  const concluido = o.completed_at ?? o.concluidoEm ?? o.lidoEm
  if (concluido) pct = 1
  const p = o.paragrafo ?? o.paragrafoId ?? o.p
  const paragrafo = typeof p === "string" && /^p-\d+$/.test(p) ? p : typeof p === "number" ? `p-${p}` : null
  return { slug, paragrafo, pct, em: instante(o.atualizadoEm ?? o.updatedAt ?? o.em ?? o.ts) }
}

/** Extrai todos os registros de progresso de um valor guardado. */
function extrair(chave: string, bruto: string): ProgressoSalvo[] {
  let valor: unknown
  try {
    valor = JSON.parse(bruto)
  } catch {
    return []
  }
  const slugDaChave = chaveDoCatalogo(chave.replace(/^koru[:\-_][a-z-]+[:\-_]/i, ""))
  const direto = normalizar(valor, slugDaChave)
  if (direto) return [direto]
  if (Array.isArray(valor)) {
    return valor.map((v) => normalizar(v, null)).filter((v): v is ProgressoSalvo => v !== null)
  }
  if (valor && typeof valor === "object") {
    const achados: ProgressoSalvo[] = []
    for (const [k, v] of Object.entries(valor as Record<string, unknown>)) {
      const reg = normalizar(v, chaveDoCatalogo(k))
      if (reg) {
        achados.push(reg)
        continue
      }
      // Legado: mapa rota → porcentagem.
      const n = numero(v)
      const slug = chaveDoCatalogo(k)
      // Valores acima de 100 são posição em px, não porcentagem: ignorados.
      if (n !== null && n >= 0 && n <= 100 && slug) achados.push({ slug, paragrafo: null, pct: Math.min(1, n > 1 ? n / 100 : n), em: 0 })
    }
    return achados
  }
  return []
}

/* ─── Store compartilhado (useSyncExternalStore) ─── */

const VAZIO: readonly ProgressoSalvo[] = []
let cacheBruto: string | null = null
let cacheValor: readonly ProgressoSalvo[] = VAZIO

function lerBruto(): string {
  try {
    const partes: string[] = []
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i)
      if (k && /^koru/i.test(k)) partes.push(`${k}\u0000${localStorage.getItem(k) ?? ""}`)
    }
    return partes.sort().join("\u0001")
  } catch {
    return ""
  }
}

function lerTodos(): readonly ProgressoSalvo[] {
  const bruto = lerBruto()
  if (bruto === cacheBruto) return cacheValor
  cacheBruto = bruto
  if (!bruto) {
    cacheValor = VAZIO
    return cacheValor
  }
  // Um registro por obra: vale o mais recente (empate: o mais adiantado).
  const porSlug = new Map<string, ProgressoSalvo>()
  for (const par of bruto.split("\u0001")) {
    const [chave, valor] = par.split("\u0000")
    for (const reg of extrair(chave, valor ?? "")) {
      const atual = porSlug.get(reg.slug)
      if (!atual || reg.em > atual.em || (reg.em === atual.em && reg.pct > atual.pct)) porSlug.set(reg.slug, reg)
    }
  }
  cacheValor = [...porSlug.values()].sort((a, b) => b.em - a.em)
  return cacheValor
}

function assinar(aviso: () => void): () => void {
  window.addEventListener("storage", aviso)
  window.addEventListener("pageshow", aviso)
  document.addEventListener("visibilitychange", aviso)
  return () => {
    window.removeEventListener("storage", aviso)
    window.removeEventListener("pageshow", aviso)
    document.removeEventListener("visibilitychange", aviso)
  }
}

/** Todos os progressos do aparelho, do mais recente ao mais antigo. No servidor: vazio. */
export function useProgressos(): readonly ProgressoSalvo[] {
  return useSyncExternalStore(assinar, lerTodos, () => VAZIO)
}

/** A obra está lida (≥ 95%)? */
export function estaLida(progressos: readonly ProgressoSalvo[], slug: string): boolean {
  return progressos.some((p) => p.slug === slug && p.pct >= LIMIAR_LIDO)
}
