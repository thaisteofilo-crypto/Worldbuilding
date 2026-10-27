import "server-only"

import type { MapaParagrafos } from "@/lib/contracts"
import { getFaixa } from "@/lib/data/audio"
import { isOffline } from "@/lib/offline"
import { memoria } from "./memoria"

/*
 * Estado do áudio de um texto para a área "Áudio" do documento (AUD-04).
 * A faixa publicada vem do contrato da P6 (getFaixa); em KORU_OFFLINE=1 a
 * memória do processo guarda os envios de teste.
 */

export interface AudioDoTexto {
  /** Faixa no ar, se houver. `url` só existe quando a P6 assina a leitura. */
  publicada: { versao: number; duracao: number; url: string | null } | null
}

export async function audioDoTexto(slug: string): Promise<AudioDoTexto> {
  if (isOffline()) {
    const versoes = memoria().audios.get(slug) ?? []
    const pub = versoes.find((v) => v.publicada)
    return { publicada: pub ? { versao: pub.versao, duracao: pub.duracao, url: null } : null }
  }
  const faixa = await getFaixa(slug)
  return {
    publicada: faixa && faixa.publicada ? { versao: faixa.versao, duracao: faixa.duracao, url: faixa.url } : null,
  }
}

export function proximaVersaoTeste(slug: string): number {
  const versoes = memoria().audios.get(slug) ?? []
  return versoes.reduce((m, v) => Math.max(m, v.versao), 0) + 1
}

export function registrarEnvioTeste(slug: string, versao: number, nome: string, duracao: number) {
  const versoes = memoria().audios.get(slug) ?? []
  memoria().audios.set(slug, [
    ...versoes.filter((v) => v.versao !== versao),
    { versao, nome, duracao, publicada: false, mapa: null, enviadoEm: new Date().toISOString() },
  ])
}

/** Publica a versão (uma publicada por texto) e devolve a que estava no ar. */
export function publicarTeste(slug: string, versao: number | null, mapa: MapaParagrafos | null): number | null {
  const versoes = memoria().audios.get(slug) ?? []
  const anterior = versoes.find((v) => v.publicada)?.versao ?? null
  memoria().audios.set(
    slug,
    versoes.map((v) => ({ ...v, publicada: v.versao === versao, mapa: v.versao === versao ? (mapa ?? v.mapa) : v.mapa }))
  )
  return anterior
}
