import type { IdParagrafo, MapaParagrafos } from "@/lib/contracts"
import { mapaCompleto } from "@/lib/audio/sincronia"

/*
 * Mapa parágrafo → tempo na publicação (AUD-05: 100% das faixas publicadas
 * com mapa p-N válido). O admin manda o mapa que a autora marcou (ou o
 * automático); o servidor confere e, se vier vazio ou fora do contrato,
 * gera o automático a partir do texto e da duração medida. Uma faixa nunca
 * vai ao ar sem mapa.
 */

/** Folga (s) para o fim do último trecho além da duração medida. */
const FOLGA_S = 0.5

/**
 * Confere o mapa contra o texto e a duração. Devolve null se estiver certo,
 * ou o motivo em português simples.
 */
export function problemaNoMapa(mapa: MapaParagrafos | null, nParagrafos: number, duracao: number): string | null {
  if (!mapa || mapa.length === 0) return "sem mapa"
  if (mapa.length !== nParagrafos) return `mapa com ${mapa.length} trechos para ${nParagrafos} parágrafos`
  let anterior = 0
  for (let i = 0; i < mapa.length; i++) {
    const t = mapa[i]
    if (t.paragrafo !== (`p-${i + 1}` as IdParagrafo)) return `trecho ${i + 1} fora de ordem`
    if (!Number.isFinite(t.inicio) || !Number.isFinite(t.fim)) return `trecho ${i + 1} sem tempo`
    if (t.inicio < anterior - 0.01) return `trecho ${i + 1} começa antes do anterior`
    if (t.fim < t.inicio) return `trecho ${i + 1} termina antes de começar`
    if (t.fim > duracao + FOLGA_S) return `trecho ${i + 1} passa do fim da faixa`
    anterior = t.inicio
  }
  if (mapa[0].inicio < 0) return "primeiro trecho antes do início"
  return null
}

/**
 * Mapa que vai ao ar: o enviado, se válido; senão o automático (proporcional
 * ao tamanho de cada parágrafo). null só quando não há texto ou duração.
 */
export function mapaParaPublicar(
  mapa: MapaParagrafos | null,
  paragrafos: readonly string[],
  duracao: number
): MapaParagrafos | null {
  if (!problemaNoMapa(mapa, paragrafos.length, duracao)) return mapa
  const gerado = mapaCompleto(paragrafos, duracao)
  return gerado && !problemaNoMapa(gerado, paragrafos.length, duracao) ? gerado : null
}
