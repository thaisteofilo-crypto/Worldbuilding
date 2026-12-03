import type { EstadoEditorial, TipoObra } from "@/lib/contracts"

/* Rótulos e datas do admin, sempre em português e no fuso de São Paulo (HEU-05). */

const FUSO = "America/Sao_Paulo"

const ROTULO_ESTADO: Record<EstadoEditorial, string> = {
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

/** Dia (AAAA-MM-DD) de um instante no fuso de São Paulo. */
function diaSaoPaulo(d: Date): string {
  return new Date(d.getTime() - 3 * 3_600_000).toISOString().slice(0, 10)
}

/**
 * Rótulo humano de agendamento (ADM-02): "hoje às 18h", "amanhã às 9h",
 * "sábado, 8 de nov., às 9h". Sempre no horário de Brasília.
 */
export function quandoHumano(iso: string | null | undefined, agora = new Date()): string {
  if (!iso) return ""
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return ""
  const hora = d.toLocaleTimeString("pt-BR", { timeZone: FUSO, hour: "numeric", minute: "2-digit" })
  const h = hora.endsWith(":00") ? `${hora.slice(0, -3)}h` : hora.replace(":", "h")
  const dia = diaSaoPaulo(d)
  if (dia === diaSaoPaulo(agora)) return `hoje às ${h}`
  if (dia === diaSaoPaulo(new Date(agora.getTime() + 86_400_000))) return `amanhã às ${h}`
  const data = d.toLocaleDateString("pt-BR", { timeZone: FUSO, weekday: "long", day: "numeric", month: "short" })
  return `${data}, às ${h}`
}

/** Sugestões de um toque para agendar: amanhã às 9h e o próximo sábado às 9h. */
export function sugestoesAgendamento(agora = new Date()): { rotulo: string; valor: string }[] {
  const hoje = diaSaoPaulo(agora)
  const base = new Date(`${hoje}T09:00:00-03:00`)
  const amanha = new Date(base.getTime() + 86_400_000)
  const semana = base.getUTCDay() // 09:00 em SP = 12:00 UTC: mesmo dia
  const ateSabado = ((6 - semana + 7) % 7) || 7
  const sabado = new Date(base.getTime() + ateSabado * 86_400_000)
  const paraCampo = (d: Date) => new Date(d.getTime() - 3 * 3_600_000).toISOString().slice(0, 16)
  const lista = [{ rotulo: "Amanhã, 9h", valor: paraCampo(amanha) }]
  if (ateSabado > 1) lista.push({ rotulo: "Sábado, 9h", valor: paraCampo(sabado) })
  return lista
}
