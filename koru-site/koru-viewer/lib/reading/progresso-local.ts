import type { IdParagrafo, ProgressoLeitura } from "@/lib/contracts"

/*
 * Progresso de leitura no aparelho (LEI-02). Seguro para o cliente.
 *
 * Uma única chave no localStorage, `koru:leitura:v1`, com um mapa
 * { [Obra.slug]: ProgressoLeitura }. A home (P1, "Continuar") lê daqui com
 * `ultimoProgresso()`; a página de leitura grava com `gravarProgressoLocal()`.
 * Logada, a leitora também tem o registro no banco (contrato P6,
 * getProgresso/salvarProgresso); vale sempre o mais recente dos dois.
 *
 * Regras (LEI-02):
 * - entre 3% e 95%: o texto abre no parágrafo salvo;
 * - acima de 95%: abre no topo e conta como lido;
 * - abaixo de 3%: abre no topo e não vira "Continuar".
 */

const CHAVE_PROGRESSO = "koru:leitura:v1"
const LIMITE_INICIO = 0.03
const LIMITE_LIDO = 0.95

type Mapa = Record<string, ProgressoLeitura>

function lerMapa(): Mapa {
  try {
    const bruto = window.localStorage.getItem(CHAVE_PROGRESSO)
    if (!bruto) return {}
    const dados = JSON.parse(bruto) as unknown
    return dados && typeof dados === "object" ? (dados as Mapa) : {}
  } catch {
    return {}
  }
}

function valido(p: unknown): p is ProgressoLeitura {
  if (!p || typeof p !== "object") return false
  const q = p as Partial<ProgressoLeitura>
  return (
    typeof q.slug === "string" &&
    typeof q.paragrafo === "string" &&
    /^p-\d+$/.test(q.paragrafo) &&
    typeof q.pct === "number" &&
    typeof q.atualizadoEm === "string"
  )
}

/** Progresso salvo neste aparelho para a obra, ou null. */
export function lerProgressoLocal(slug: string): ProgressoLeitura | null {
  const p = lerMapa()[slug]
  return valido(p) ? p : null
}

/** Grava (substitui) o progresso da obra neste aparelho. */
export function gravarProgressoLocal(p: ProgressoLeitura): void {
  try {
    const mapa = lerMapa()
    mapa[p.slug] = p
    window.localStorage.setItem(CHAVE_PROGRESSO, JSON.stringify(mapa))
  } catch {
    // Sem armazenamento (aba privada, cota cheia): a leitura segue sem retomada.
  }
}

/** O mais recente entre dois registros (o do aparelho e o do banco). */
export function maisRecente(
  a: ProgressoLeitura | null,
  b: ProgressoLeitura | null
): ProgressoLeitura | null {
  if (!a) return b
  if (!b) return a
  return Date.parse(b.atualizadoEm) > Date.parse(a.atualizadoEm) ? b : a
}

/** O texto deve abrir no parágrafo salvo? (entre 3% e 95%) */
export function deveRetomar(p: ProgressoLeitura | null): p is ProgressoLeitura {
  return Boolean(p && p.pct >= LIMITE_INICIO && p.pct <= LIMITE_LIDO)
}

/** Monta um registro novo. */
export function novoProgresso(
  slug: string,
  paragrafo: IdParagrafo,
  pct: number,
  audioT: number | null
): ProgressoLeitura {
  return {
    slug,
    paragrafo,
    pct: Math.max(0, Math.min(1, Math.round(pct * 1000) / 1000)),
    audioT: audioT === null ? null : Math.round(audioT * 10) / 10,
    atualizadoEm: new Date().toISOString(),
  }
}

/* ─── Volta ao ponto exato (MUN-01) ───────────────────────────────────
 * Ao sair do texto para uma ficha (ou qualquer página) e voltar pelo
 * histórico, a leitura volta ao mesmo parágrafo, na mesma altura da tela,
 * qualquer que seja a fração lida (o "Continuar" de LEI-02 só vale de 3% a
 * 95%; aqui é a volta imediata). Fica na sessionStorage, por caminho.
 */

const CHAVE_VOLTA = "koru:leitura:volta:v1"
const VOLTA_MAX_MS = 30 * 60 * 1000
const HISTORICO_MS = 4000

export interface PontoVolta {
  /** id do parágrafo no topo da tela (p-N), ou null. */
  paragrafo: string | null
  /** Distância do topo do parágrafo ao topo da janela, em px. */
  deslocamento: number
  /** scrollY no momento (reserva, se o parágrafo sumir). */
  y: number
  em: number
}

let ultimoHistorico = 0
if (typeof window !== "undefined") {
  // Captura: roda antes do popstate do roteador do Next, que já monta a página
  // de volta (e o efeito da Retomada) dentro do mesmo evento (MUN-01).
  window.addEventListener(
    "popstate",
    () => {
      ultimoHistorico = Date.now()
    },
    { capture: true }
  )
  try {
    const nav = performance.getEntriesByType("navigation")[0] as PerformanceNavigationTiming | undefined
    if (nav?.type === "back_forward") ultimoHistorico = Date.now()
  } catch {
    // Sem Navigation Timing: só o popstate conta.
  }
}

/** A página atual foi aberta por voltar/avançar do navegador (há pouco)? */
export function chegouPeloHistorico(): boolean {
  if (Date.now() - ultimoHistorico < HISTORICO_MS) return true
  // O roteador do Next registra o popstate antes deste módulo e monta a página
  // de volta dentro do próprio evento: aqui o evento ainda está em curso.
  return typeof window !== "undefined" && window.event?.type === "popstate"
}

function lerVoltas(): Record<string, PontoVolta> {
  try {
    const bruto = window.sessionStorage.getItem(CHAVE_VOLTA)
    const dados = bruto ? (JSON.parse(bruto) as unknown) : null
    return dados && typeof dados === "object" ? (dados as Record<string, PontoVolta>) : {}
  } catch {
    return {}
  }
}

/** Grava o ponto de volta do caminho (ex.: "/contos/amara"). */
export function gravarVolta(caminho: string, ponto: Omit<PontoVolta, "em">): void {
  try {
    const mapa = lerVoltas()
    mapa[caminho] = { ...ponto, em: Date.now() }
    window.sessionStorage.setItem(CHAVE_VOLTA, JSON.stringify(mapa))
  } catch {
    // Sem armazenamento: o voltar cai na rolagem padrão do navegador.
  }
}

/** Ponto de volta recente (≤ 30 min) do caminho, ou null. */
export function lerVolta(caminho: string): PontoVolta | null {
  const p = lerVoltas()[caminho]
  if (!p || typeof p.y !== "number" || typeof p.em !== "number") return null
  return Date.now() - p.em <= VOLTA_MAX_MS ? p : null
}
