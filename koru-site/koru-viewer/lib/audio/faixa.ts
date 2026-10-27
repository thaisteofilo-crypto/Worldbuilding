import "server-only"

import type { FaixaAudio, IdParagrafo, Obra } from "@/lib/contracts"
import { getFaixa } from "@/lib/data/audio"
import { isOffline } from "@/lib/offline"
import { readMarkdownFresh } from "@/lib/content"
import { contarParagrafos, prepararTexto } from "@/components/koru/content-utils"

/*
 * Faixa da obra para a página de leitura (AUD-01).
 * Em produção é só o contrato da P6 (`getFaixa`: faixa publicada com signed
 * URL). No modo KORU_OFFLINE (só em `next dev`) algumas obras ganham uma
 * faixa de demonstração gerada no servidor (tons suaves, um por parágrafo),
 * para verificar o player, a Media Session e a sincronia sem Supabase.
 * As demais ficam sem áudio, para verificar o estado "sem áudio".
 */

const DEMONSTRACAO = new Set(["contos/amara", "contos/oruku", "livro/01", "livro/02"])

/** Segundos por parágrafo na faixa de demonstração. */
export const SEGUNDOS_DEMO = 5

export async function obterFaixa(obra: Obra): Promise<FaixaAudio | null> {
  const faixa = await getFaixa(obra.slug)
  if (faixa) return faixa.publicada ? faixa : null
  if (!isOffline() || !DEMONSTRACAO.has(obra.slug) || !obra.caminho) return null

  const doc = await readMarkdownFresh(obra.caminho)
  const n = Math.max(1, contarParagrafos(prepararTexto(doc.content).corpo))
  return {
    id: `demo-${obra.slug.replace("/", "-")}`,
    slug: obra.slug,
    url: `${obra.href}/som-demo?n=${n}`,
    mime: "audio/mpeg",
    duracao: n * SEGUNDOS_DEMO,
    versao: 0,
    publicada: true,
    mapa: Array.from({ length: n }, (_, i) => ({
      paragrafo: `p-${i + 1}` as IdParagrafo,
      inicio: i * SEGUNDOS_DEMO,
      fim: (i + 1) * SEGUNDOS_DEMO,
    })),
  }
}
