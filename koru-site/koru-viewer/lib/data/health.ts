import "server-only"

/*
 * STUB P0 → dono na onda 1: P6. Consumido pela P5 na linha de saúde (ADM-04).
 * Assinatura final congelada: `getSaude()`.
 * Retorno neutro: "ainda não verificado", sem alarme e sem ação.
 */

import type { EstadoSaude } from "@/lib/contracts"

export async function getSaude(): Promise<EstadoSaude> {
  return {
    ok: false,
    mensagem: "A verificação do site ainda não está ligada.",
    acao: null,
    problemas: [],
    ultimaPublicacao: null,
    ultimoKeepalive: null,
    verificadoEm: new Date().toISOString(),
  }
}
