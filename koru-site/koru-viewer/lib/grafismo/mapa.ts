import { CORES_OBRA, CORES_PERSONAGEM } from "../characters"
import type { HEX } from "../social/cores"

/*
 * EMENDA 2026-10-28 (07): do Doppler fica só a forma (modelo + variação).
 * A cor de cada obra é o MESMO par [A topo, B base] que a capa granulada
 * anterior usava (obra.cores em lib/navigation.ts, antes do pacote A):
 * - contos/<p> e personagens/<p>: CORES_PERSONAGEM[p].capa;
 * - livro/<n>: CORES_OBRA.livro; livro/epilogo: CORES_OBRA.epilogo;
 * - biblia/*: CORES_OBRA.biblia; mundo e conto sem personagem: CORES_OBRA.mundo;
 * - chave sem regra (slots de imagem): um desses pares, pelo hash da chave.
 * Nenhum par novo: a variação entre cards vizinhos vem da forma (semente).
 */

export type TokenCor = keyof typeof HEX
type Par = readonly [TokenCor, TokenCor]

/** "var(--color-oru)" → "oru". */
const token = (v: string) => v.replace(/^var\(--color-([a-z0-9-]+)\)$/, "$1") as TokenCor
const par = (p: readonly [string, string]): Par => [token(p[0]), token(p[1])]

/** Todos os pares das capas anteriores (Fundações), sem repetição. */
export const PARES_MARCA: readonly Par[] = [
  ...Object.values(CORES_PERSONAGEM).map((c) => par(c.capa)),
  ...Object.values(CORES_OBRA).map(par),
].filter((p, i, todos) => todos.findIndex((q) => q[0] === p[0] && q[1] === p[1]) === i)

/** Par de cores [topo, base] do grafismo de uma chave. */
export function coresDe(chave: string): Par {
  const [secao, slug = ""] = chave.split("/")
  if ((secao === "contos" || secao === "personagens") && slug in CORES_PERSONAGEM)
    return par(CORES_PERSONAGEM[slug as keyof typeof CORES_PERSONAGEM].capa)
  if (secao === "contos" || secao === "mundo") return par(CORES_OBRA.mundo)
  if (secao === "livro") return par(slug === "epilogo" ? CORES_OBRA.epilogo : CORES_OBRA.livro)
  if (secao === "biblia") return par(CORES_OBRA.biblia)
  return PARES_MARCA[hash(chave) % PARES_MARCA.length]
}

function hash(s: string): number {
  let h = 2166136261
  for (const c of s) {
    h ^= c.charCodeAt(0)
    h = Math.imul(h, 16777619)
  }
  return h >>> 0
}

const CHAVES_BIBLIA: readonly string[] = [
  "manifesto",
  "parte-00",
  "parte-01",
  "parte-02",
  "parte-03",
  "parte-04",
  "parte-05",
  "parte-06",
  "parte-07",
  "parte-08",
  "glossario-de-koru",
  "glossario-de-lugares",
]

/** Todas as chaves do catálogo atual (teste de unicidade e página de variações). */
export const CHAVES_GRAFISMO: readonly string[] = [
  ...["01", "02", "03", "04", "05", "06", "07", "08", "09", "10", "11", "12", "epilogo"].map((s) => `livro/${s}`),
  ...["amara", "oruku", "beku", "obaru", "kemdi", "temi", "orike", "temiku", "kairo"].map((s) => `contos/${s}`),
  ...["temiku", "amara", "oruku", "beku", "obaru", "kemdi", "temi", "orike", "kairo"].map((s) => `personagens/${s}`),
  ...CHAVES_BIBLIA.map((s) => `biblia/${s}`),
  "mundo",
]
