import { CORES_OBRA, CORES_PERSONAGEM } from "../characters"
import type { HEX } from "../social/cores"
import type { CorDoppler, ModeloDoppler } from "./doppler"

/*
 * EMENDA 2026-10-28 (07): do Doppler fica só a forma (modelo + variação).
 * A cor de cada obra é um par da marca [A topo, B base], de Fundações:
 * - contos/<p> e personagens/<p>: CORES_PERSONAGEM[p].capa (lib/characters);
 * - livro, epílogo, bíblia, Mundo: pares da paleta Korú/Ilustração abaixo,
 *   começando pelo par de CORES_OBRA da seção, e variando por capítulo/parte
 *   para os cards vizinhos não repetirem cor;
 * - slots de imagem e chave sem regra: par pelo hash da chave.
 * O campo `cor` (série Doppler) continua no tipo só por compatibilidade e
 * não pinta nada.
 */

export type TokenCor = keyof typeof HEX
type Par = readonly [TokenCor, TokenCor]

/** "var(--color-oru)" → "oru". */
const token = (v: string) => v.replace(/^var\(--color-([a-z0-9-]+)\)$/, "$1") as TokenCor
const par = (p: readonly [string, string]): Par => [token(p[0]), token(p[1])]

/** Pares da marca (Fundações: Korú + Ilustração), sempre claro → escuro. */
export const PARES_MARCA: readonly Par[] = [
  ["oru", "temu"],
  ["amarelo", "laranja"],
  ["azulfrio", "pinho"],
  ["rosa-palido", "coral"],
  ["bomi", "solido"],
  ["oru", "coral"],
  ["temu", "pinho"],
  ["azulfrio", "solido"],
  ["amarelo", "oru"],
  ["rosa-palido", "temu"],
  ["bomi", "pinho"],
  ["mist-200", "solido"],
]

const desloca = (base: Par, i: number): Par => {
  const k = PARES_MARCA.findIndex((x) => x[0] === base[0] && x[1] === base[1])
  return PARES_MARCA[((k < 0 ? 0 : k) + i) % PARES_MARCA.length]
}

/** Par de cores [topo, base] do grafismo de uma chave. */
export function coresDe(chave: string): Par {
  const [secao, slug = ""] = chave.split("/")
  if ((secao === "contos" || secao === "personagens") && slug in CORES_PERSONAGEM)
    return par(CORES_PERSONAGEM[slug as keyof typeof CORES_PERSONAGEM].capa)
  if (secao === "livro") {
    if (slug === "epilogo") return par(CORES_OBRA.epilogo)
    const n = Number.parseInt(slug, 10)
    return desloca(par(CORES_OBRA.livro), Number.isFinite(n) && n > 0 ? n - 1 : 0)
  }
  if (secao === "biblia") {
    const i = CHAVES_BIBLIA.indexOf(slug)
    return desloca(par(CORES_OBRA.biblia), i < 0 ? 0 : i)
  }
  if (secao === "mundo") return par(CORES_OBRA.mundo)
  return PARES_MARCA[hash(chave) % PARES_MARCA.length]
}

/*
 * Mapa obra → modelo e cor da Série Doppler (07 §"Mapa obra → modelo").
 * Fonte única da cor de cada obra no grafismo. A chave é o slug do
 * catálogo ("livro/03", "contos/amara", "biblia/parte-02", "mundo") ou
 * "personagens/<slug>".
 *
 * Refinamentos do pacote A: nenhum par (modelo, cor) se repete no site
 * inteiro (a home mistura livro, contos e Mundo na mesma tela). A única
 * repetição é proposital: conto e ficha do mesmo personagem.
 * - Contos e personagens: os 8 pares oficiais (e Oruku em branco).
 * - Livro: cap. I–VIII percorrem 01→08 com a cor do modelo quatro casas
 *   adiante; IX–XII voltam a 01→04 e o epílogo é o 08, com a cor seis
 *   casas adiante.
 * - Bíblia: parte-02…08 usam o modelo de mesmo número em branco (o 01 em
 *   branco é do Oruku, então a parte-01 é o 01 em coral); manifesto,
 *   parte-00 e os dois glossários usam 01→04 com a cor duas casas adiante.
 * - Mundo: 05 em rosa (o 05 em cor é da Amara; o 05 branco, da parte-05).
 * - Obra nova sem regra: modelo pelo hash do slug, na cor oficial.
 */

interface GrafismoObra {
  modelo: ModeloDoppler
  cor: CorDoppler
}

const COR_OFICIAL: Record<ModeloDoppler, CorDoppler> = {
  1: "salmao-marrom",
  2: "ocre",
  3: "amarelo",
  4: "coral",
  5: "ocre-ceu",
  6: "salvia-floresta",
  7: "rosa",
  8: "rosa-ameixa",
}

const oficial = (m: number): GrafismoObra => ({ modelo: m as ModeloDoppler, cor: COR_OFICIAL[m as ModeloDoppler] })
/** Modelo `m` com a cor oficial do modelo `casas` adiante. */
const deslocada = (m: number, casas: number): GrafismoObra => ({
  modelo: m as ModeloDoppler,
  cor: COR_OFICIAL[(((m - 1 + casas) % 8) + 1) as ModeloDoppler],
})
const branco = (m: number): GrafismoObra => ({ modelo: m as ModeloDoppler, cor: "branco" })

/** Personagens: o mesmo par no conto e na ficha. */
const PERSONAGEM: Record<string, GrafismoObra> = {
  temiku: oficial(1), // dois focos (Amara e Oruku), origem de evento
  amara: oficial(5), // ocre que vira céu frio: a dissolução azul-fria
  oruku: branco(1), // nunca aparece com cor: só rastro e frequência
  beku: oficial(3),
  obaru: oficial(6), // densidade solidificada
  kemdi: oficial(7),
  temi: oficial(8), // nômade, ondas que se deslocam
  orike: oficial(2),
  kairo: oficial(4), // sinal de Era VI
}

const BIBLIA_COR: Record<string, number> = {
  manifesto: 1,
  "parte-00": 2,
  "glossario-de-koru": 3,
  "glossario-de-lugares": 4,
}

function hash(s: string): number {
  let h = 2166136261
  for (const c of s) {
    h ^= c.charCodeAt(0)
    h = Math.imul(h, 16777619)
  }
  return h >>> 0
}

export function grafismoDe(chave: string): GrafismoObra {
  const [secao, slug = ""] = chave.split("/")
  if ((secao === "contos" || secao === "personagens") && PERSONAGEM[slug]) return PERSONAGEM[slug]
  if (secao === "livro") {
    if (slug === "epilogo") return deslocada(8, 6)
    const n = Number.parseInt(slug, 10)
    if (n >= 1) {
      const i = (n - 1) % 12
      const m = (i % 8) + 1
      return deslocada(m, i < 8 ? 4 : 6)
    }
  }
  if (secao === "biblia") {
    const parte = /^parte-0([1-8])$/.exec(slug)
    if (slug === "parte-01") return deslocada(1, 3)
    if (parte) return branco(Number(parte[1]))
    if (BIBLIA_COR[slug]) return deslocada(BIBLIA_COR[slug], 2)
  }
  if (secao === "mundo") return { modelo: 5, cor: "rosa" }
  return oficial((hash(chave) % 8) + 1)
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
