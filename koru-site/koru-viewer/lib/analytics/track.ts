/*
 * STUB P0 → dono na onda 1: P6 (analytics).
 * Assinatura final congelada: `track(evento)` e `definirOptOut(optOut)`.
 * A P6 implementa lote, sendBeacon, event_id, fila offline e opt-out (ANL-01).
 * Retorno neutro: não envia nada.
 */

import type { EventoParaTrack } from "@/lib/contracts"

export function track(evento: EventoParaTrack): void {
  void evento
}

/** Liga/desliga a medição para esta leitora (ANL-02). */
export function definirOptOut(optOut: boolean): void {
  void optOut
}
