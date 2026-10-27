import type { EstadoEditorial, TipoObra } from "@/lib/contracts"

/* Rótulos e datas do admin, sempre em português e no fuso de São Paulo (HEU-05). */

export const FUSO = "America/Sao_Paulo"

export const ROTULO_ESTADO: Record<EstadoEditorial, string> = {
  rascunho: "Rascunho",
  agendado: "Agendado",
  no_ar: "No ar",
  arquivado: "Arquivado",
}

export const ROTULO_TIPO: Record<TipoObra, string> = {
  capitulo: "Capítulo",
  epilogo: "Epílogo",
  conto: "Conto",
  biblia: "Bíblia",
  mundo: "Mundo",
}

/** "28 out., 09:00" no fuso de São Paulo. */
export function dataCurta(iso: string | null | undefined): string {
  if (!iso) return ""
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return ""
  return d.toLocaleString("pt-BR", {
    timeZone: FUSO,
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  })
}

export function rotuloEstado(estado: EstadoEditorial, publicarEm: string | null): string {
  if (estado === "agendado" && publicarEm) return `Agendado para ${dataCurta(publicarEm)}`
  return ROTULO_ESTADO[estado]
}

/**
 * Converte o valor de <input type="datetime-local"> (horário de São Paulo,
 * sem fuso) em ISO UTC. São Paulo não tem horário de verão desde 2019: -03:00.
 */
export function localSaoPauloParaIso(valor: string): string | null {
  if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(valor)) return null
  const d = new Date(`${valor}:00-03:00`)
  return Number.isNaN(d.getTime()) ? null : d.toISOString()
}

/** Agora + `minutos`, no formato de <input type="datetime-local"> em São Paulo. */
export function sugestaoAgendamento(minutos = 60): string {
  const d = new Date(Date.now() + minutos * 60_000 - 3 * 3_600_000)
  return d.toISOString().slice(0, 16)
}
