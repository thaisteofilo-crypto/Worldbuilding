import "server-only"

import type { AbandonoParagrafo, IdParagrafo, PeriodoLeitoras, ResumoLeitoras } from "@/lib/contracts"
import { getAbandono, getResumoLeitoras } from "@/lib/data/audience"
import { isOffline } from "@/lib/offline"

/*
 * Dados do painel "Leitoras" (ANL-03). Em produção vêm só do servidor, pelo
 * contrato da P6 (que confere requireAdmin e lê "Hoje" dos eventos brutos e
 * 7/30 dias das views materializadas). Em KORU_OFFLINE=1 há um exemplo fixo
 * para conferir a tela: "Hoje" vem vazio de propósito (estado vazio).
 */

export function periodoValido(v: string | undefined): PeriodoLeitoras {
  return v === "hoje" || v === "30d" ? v : "7d"
}

function exemplo(periodo: PeriodoLeitoras): ResumoLeitoras {
  const vazio: ResumoLeitoras = {
    periodo,
    entraram: 0,
    leram: 0,
    terminaram: 0,
    voltaram: 0,
    obras: [],
    origens: [],
    atualizadoEm: new Date().toISOString(),
  }
  if (periodo === "hoje") return vazio
  const k = periodo === "7d" ? 1 : 3
  return {
    ...vazio,
    entraram: 42 * k,
    leram: 18 * k,
    terminaram: 9 * k,
    voltaram: 11 * k,
    obras: [
      { slug: "livro/01", titulo: "O que ela é", personagem: null, abriram: 30 * k, comecaram: 18 * k, metade: 11 * k, terminaram: 7 * k, ouviram: 4 * k },
      { slug: "contos/amara", titulo: "Amara", personagem: "amara", abriram: 14 * k, comecaram: 9 * k, metade: 5 * k, terminaram: 2 * k, ouviram: 2 * k },
      { slug: "contos/oruku", titulo: "Oruku", personagem: "oruku", abriram: 6 * k, comecaram: 4 * k, metade: 1 * k, terminaram: 0, ouviram: 0 },
    ],
    origens: [
      { origem: "Instagram", visitas: 21 * k },
      { origem: "Link direto", visitas: 12 * k },
      { origem: "WhatsApp", visitas: 5 * k },
      { origem: "Google", visitas: 3 * k },
      { origem: "Outros sites", visitas: 1 * k },
    ],
  }
}

export async function resumoLeitoras(periodo: PeriodoLeitoras): Promise<ResumoLeitoras> {
  if (isOffline()) return exemplo(periodo)
  return getResumoLeitoras(periodo)
}

export async function abandonoDe(slug: string, periodo: PeriodoLeitoras, paragrafos: number): Promise<AbandonoParagrafo[]> {
  if (!isOffline()) return getAbandono(slug, periodo)
  const obra = exemplo(periodo).obras.find((o) => o.slug === slug)
  if (!obra || paragrafos === 0) return []
  // Exemplo determinístico: um pico perto do começo e outro no meio do texto.
  const saidas = obra.abriram - obra.terminaram
  const picos = [Math.floor(paragrafos * 0.08), Math.floor(paragrafos * 0.45), Math.floor(paragrafos * 0.7)]
  const pesos = [0.45, 0.35, 0.2]
  return picos
    .map((p, i) => ({ paragrafo: `p-${p + 1}` as IdParagrafo, pararamAqui: Math.round(saidas * pesos[i]) }))
    .filter((a) => a.pararamAqui > 0)
}
