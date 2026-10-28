import "server-only"

import type { FaixaAudio, IdParagrafo, Obra } from "@/lib/contracts"
import { getFaixa } from "@/lib/data/audio"
import { isOffline } from "@/lib/offline"
import { readMarkdownFresh } from "@/lib/content"
import { contarParagrafos, prepararTexto } from "@/components/koru/content-utils"

/*
 * Faixa da obra para a página de leitura (AUD-01).
 * Em produção é só o contrato da P6 (`getFaixa`: faixa publicada com signed
 * URL). No modo KORU_OFFLINE (só em `next dev`) TODA obra com texto (cada
 * capítulo do livro, o epílogo, cada conto e cada parte da bíblia) ganha a
 * faixa de demonstração gerada no servidor (som-demo.ts: tons suaves, um por
 * parágrafo), para que nenhum texto fique sem controle de áudio e o player,
 * a Media Session e a sincronia possam ser verificados sem Supabase.
 * Uma faixa publicada de verdade sempre vence a de demonstração.
 *
 * Situação em 2026-10-28: nenhuma narração real publicada (Supabase novo sem
 * chaves); todas as obras estão no fallback som-demo em desenvolvimento e
 * sem áudio em produção até a autora subir as faixas pelo admin.
 * Para ver o estado "sem áudio" no dev: KORU_SEM_AUDIO=1 (todas as obras) ou
 * abrir uma obra de DEMO_SEM_AUDIO, que fica sem faixa de demonstração de
 * propósito para que o estado "sem áudio" (AUD-01) seja verificável no mesmo
 * servidor de revisão (tests/e2e/leitura/_comum.ts → SEM_AUDIO).
 */

/** Obras (href) que ficam sem faixa de demonstração no modo offline. */
export const DEMO_SEM_AUDIO = new Set(
  (process.env.KORU_DEMO_SEM_AUDIO ?? "/contos/beku").split(",").map((h) => h.trim()).filter(Boolean)
)

/** Segundos por parágrafo na faixa de demonstração. */
export const SEGUNDOS_DEMO = 5

export async function obterFaixa(obra: Obra): Promise<FaixaAudio | null> {
  const faixa = await getFaixa(obra.slug)
  if (faixa) return faixa.publicada ? faixa : null
  if (!isOffline() || process.env.KORU_SEM_AUDIO === "1" || !obra.caminho) return null
  if (DEMO_SEM_AUDIO.has(obra.href)) return null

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
