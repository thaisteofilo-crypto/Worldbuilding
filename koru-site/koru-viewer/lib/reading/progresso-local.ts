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

export const CHAVE_PROGRESSO = "koru:leitura:v1"
export const LIMITE_INICIO = 0.03
export const LIMITE_LIDO = 0.95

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

/** O texto já foi lido até o fim (acima de 95%)? */
export function foiLido(p: ProgressoLeitura | null): boolean {
  return Boolean(p && p.pct > LIMITE_LIDO)
}

/**
 * O "Continuar" da home: a leitura em andamento mais recente deste aparelho
 * (entre 3% e 95%), ou null. Nunca mais de uma.
 */
export function ultimoProgresso(): ProgressoLeitura | null {
  let melhor: ProgressoLeitura | null = null
  for (const p of Object.values(lerMapa())) {
    if (!valido(p) || !deveRetomar(p)) continue
    melhor = maisRecente(melhor, p)
  }
  return melhor
}

/** Todos os slugs lidos até o fim neste aparelho (selo "lido" do índice). */
export function slugsLidos(): Set<string> {
  return new Set(
    Object.values(lerMapa())
      .filter((p) => valido(p) && foiLido(p))
      .map((p) => p.slug)
  )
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
