import "server-only"

/*
 * STUB P0 → dono na onda 1: P6.
 * Assinaturas finais congeladas. A P6 lê `audio_tracks` (uma publicada por
 * documento) e gera signed URL com cacheLife de 5 h (AUD-03).
 * Retorno neutro: nenhuma faixa (o botão "Ouvir" da P2 não aparece).
 */

import type { FaixaAudio } from "@/lib/contracts"

/** Faixa publicada da obra, com signed URL; null quando não há áudio. */
export async function getFaixa(slug: string): Promise<FaixaAudio | null> {
  void slug
  return null
}

export interface UploadAudio {
  /** Endpoint TUS assinado. */
  url: string
  /** Caminho versionado de destino: audio/<doc>/<versão>.m4a */
  caminho: string
  versao: number
}

/** Prepara um upload TUS (só admin). null quando indisponível. */
export async function prepararUploadAudio(slug: string): Promise<UploadAudio | null> {
  void slug
  return null
}
