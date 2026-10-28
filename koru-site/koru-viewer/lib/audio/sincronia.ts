import type { IdParagrafo, MapaParagrafos, TrechoParagrafo } from "@/lib/contracts"

/*
 * Texto e voz sincronizados por parágrafo (AUD-05, 04 §a.5).
 * O mapa é ordenado por início; a busca é binária e roda a cada
 * timeupdate (~4×/s) sem custo perceptível.
 */

/**
 * Atraso de exibição: a leitora percebe mais o destaque atrasado do que o
 * adiantado (04 §a.5), então o parágrafo novo acende ~100ms antes.
 */
const ADIANTAMENTO_S = 0.1

/** Parágrafo sendo narrado no instante `t` (segundos), ou null. */
export function paragrafoNoTempo(mapa: MapaParagrafos | null, t: number): IdParagrafo | null {
  if (!mapa || mapa.length === 0) return null
  const alvo = t + ADIANTAMENTO_S
  let lo = 0
  let hi = mapa.length - 1
  if (alvo < mapa[0].inicio) return mapa[0].paragrafo
  while (lo < hi) {
    const meio = (lo + hi + 1) >> 1
    if (mapa[meio].inicio <= alvo) lo = meio
    else hi = meio - 1
  }
  return mapa[lo].paragrafo
}

/** Início (s) do parágrafo na faixa, ou null se o mapa não o tem. */
export function inicioDoParagrafo(mapa: MapaParagrafos | null, id: IdParagrafo): number | null {
  if (!mapa) return null
  const trecho = mapa.find((m) => m.paragrafo === id)
  if (trecho) return trecho.inicio
  // Parágrafo sem voz (ex.: epígrafe não narrada): começa no próximo narrado.
  const n = Number(id.slice(2))
  const seguinte = mapa.find((m) => Number(m.paragrafo.slice(2)) > n)
  return seguinte ? seguinte.inicio : null
}

/** "1 minuto e 30 segundos" (aria-valuetext do player, AUD-02). */
export function tempoPorExtenso(segundos: number): string {
  const s = Math.max(0, Math.floor(segundos))
  const h = Math.floor(s / 3600)
  const m = Math.floor((s % 3600) / 60)
  const r = s % 60
  const partes: string[] = []
  if (h) partes.push(`${h} ${h === 1 ? "hora" : "horas"}`)
  if (m) partes.push(`${m} ${m === 1 ? "minuto" : "minutos"}`)
  if (r || partes.length === 0) partes.push(`${r} ${r === 1 ? "segundo" : "segundos"}`)
  if (partes.length === 1) return partes[0]
  return `${partes.slice(0, -1).join(", ")} e ${partes[partes.length - 1]}`
}

/** "1:30" (relógio do player expandido; sem aria-live). */
export function tempoCurto(segundos: number): string {
  const s = Math.max(0, Math.floor(segundos))
  const h = Math.floor(s / 3600)
  const m = Math.floor((s % 3600) / 60)
  const r = String(s % 60).padStart(2, "0")
  return h ? `${h}:${String(m).padStart(2, "0")}:${r}` : `${m}:${r}`
}

/**
 * Mapa completo de uma faixa (AUD-05). Usa os inícios marcados à mão para os
 * primeiros parágrafos; o restante do tempo é dividido entre os parágrafos
 * que faltam, proporcional ao número de caracteres de cada um (a voz lê em
 * ritmo quase constante). Nunca devolve mapa vazio quando há texto e duração.
 */
export function mapaCompleto(
  paragrafos: readonly string[],
  duracao: number,
  inicios: readonly number[] = []
): MapaParagrafos | null {
  const n = paragrafos.length
  if (!n || !(duracao > 0)) return null
  const marcados = inicios.slice(0, n)
  const tempos = [...marcados]
  const desde = marcados.length ? marcados[marcados.length - 1] : 0
  const restantes = paragrafos.slice(marcados.length ? marcados.length - 1 : 0)
  const pesos = restantes.map((p) => Math.max(1, p.length))
  const total = pesos.reduce((a, b) => a + b, 0)
  const janela = Math.max(0, duracao - desde)
  let acc = desde
  // O último marcado já está em `tempos`; os seguintes começam ao fim dele.
  pesos.forEach((peso, i) => {
    if (i > 0 || !marcados.length) tempos.push(acc)
    acc += (peso / total) * janela
  })
  return tempos.slice(0, n).map<TrechoParagrafo>((inicio, i) => ({
    paragrafo: `p-${i + 1}` as IdParagrafo,
    inicio: Math.round(inicio * 100) / 100,
    fim: Math.round((tempos[i + 1] ?? duracao) * 100) / 100,
  }))
}
