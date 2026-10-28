/*
 * Regras puras da linha de saúde (ADM-04), sem servidor nem banco, para
 * serem testadas sozinhas (tests/e2e/admin/saude-regras.spec.ts).
 * Keep-alive: GitHub Action diária; alerta só acima de 26 h (24 h + 2 h de
 * tolerância para atraso do agendador do GitHub), nunca antes.
 */

import type { ProblemaSaude } from "@/lib/contracts"

export const KEEPALIVE_MAX_H = 26

export interface SaudeBruta {
  ultimo_keepalive?: string | null
  ultima_publicacao?: string | null
  falhas_ingestao?: number
  falhas_audio?: number
  violacoes_csp?: number
  falhas_ia?: number
  agendados_atrasados?: number
}

export function diagnosticar(s: SaudeBruta, agoraMs: number, iaConfigurada: boolean): ProblemaSaude[] {
  const problemas: ProblemaSaude[] = []
  const keepalive = s.ultimo_keepalive ? Date.parse(s.ultimo_keepalive) : NaN
  if (Number.isNaN(keepalive) || agoraMs - keepalive > KEEPALIVE_MAX_H * 3600_000) problemas.push("keepalive_atrasado")
  if (Number(s.agendados_atrasados) > 0) problemas.push("agendamento_atrasado")
  if (!iaConfigurada || Number(s.falhas_ia) > 0) problemas.push("falha_ia")
  if (Number(s.falhas_audio) > 0) problemas.push("falha_audio")
  if (Number(s.falhas_ingestao) > 0) problemas.push("falha_ingestao")
  if (Number(s.violacoes_csp) > 0) problemas.push("violacao_csp")
  return problemas
}
