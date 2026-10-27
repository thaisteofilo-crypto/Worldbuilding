import "server-only"

/*
 * STUB P0 → dono na onda 1: P6. Consumido pela P5 na tela "Leitoras".
 * Assinaturas finais congeladas. A P6 lê "Hoje" dos eventos brutos e 7/30
 * dias das views materializadas, sempre depois de requireAdmin() (ANL-03).
 * Retorno neutro: tudo zerado.
 */

import type { AbandonoParagrafo, PeriodoLeitoras, ResumoLeitoras } from "@/lib/contracts"

export async function getResumoLeitoras(periodo: PeriodoLeitoras): Promise<ResumoLeitoras> {
  return {
    periodo,
    entraram: 0,
    leram: 0,
    terminaram: 0,
    voltaram: 0,
    obras: [],
    origens: [],
    atualizadoEm: null,
  }
}

/** Onde as leitoras param numa obra, por parágrafo. */
export async function getAbandono(slug: string, periodo: PeriodoLeitoras): Promise<AbandonoParagrafo[]> {
  void slug
  void periodo
  return []
}
