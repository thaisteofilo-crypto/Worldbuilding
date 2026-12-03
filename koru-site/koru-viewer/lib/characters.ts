/*
 * Personagens: slugs, ordem e cor (P0, unificado na P8).
 * O texto de cada ficha (nome, espécie, corpo, marcas, estado, conexões) vem
 * de components/lore/fichas.ts, conferido com content/biblia/parte-05.
 * Este arquivo não guarda mais espécie nem descrição, para não haver duas
 * fontes divergentes.
 *
 * EMENDA 2026-10-28 (07, topo): as cores voltam a ser as da marca
 * (Fundações). A bolinha voltou à cor anterior ao pacote A (git 1ec1456^)
 * e `capa` [A, B] é o degradê das listras do grafismo Doppler
 * (lib/grafismo/mapa.ts). Nenhum token dp-* pinta a interface.
 *
 * Fonte única de cor por personagem (IDV-08). A mesma cor aparece na bolinha,
 * na capa granulada, no rótulo de capítulo, nos templates sociais e no admin.
 * Valores são sempre tokens de app/globals.css, nunca hex.
 * capa[0] é a cor mais clara: fica na faixa de cima (a luz vem do teto do Akwu).
 */
interface CoresPersonagem {
  /** Cor da bolinha de 12px. */
  dot: string
  /** Cores A (clara, topo) e B da capa granulada. */
  capa: readonly [string, string]
  /** Nome legível usado como rótulo acessível da cor. */
  rotulo: string
  /** Variante "dissolução" da capa (só Amara, azul-frio). */
  dissolucao?: boolean
}

const cor = (token: string) => `var(--color-${token})`

export const CORES_PERSONAGEM = {
  temiku: { dot: cor("petroleo"), capa: [cor("azulfrio"), cor("bomi")], rotulo: "Temiku" },
  amara: { dot: cor("azul"), capa: [cor("azulfrio"), cor("solido")], rotulo: "Amara", dissolucao: true },
  oruku: { dot: cor("rosa-palido"), capa: [cor("paper"), cor("azulfrio")], rotulo: "Oruku" },
  beku: { dot: cor("oru"), capa: [cor("amarelo"), cor("coral")], rotulo: "Beku" },
  obaru: { dot: cor("solido"), capa: [cor("temu"), cor("solido")], rotulo: "Obaru" },
  kemdi: { dot: cor("temu"), capa: [cor("bomi"), cor("pinho")], rotulo: "Kemdi" },
  temi: { dot: cor("amarelo"), capa: [cor("oru"), cor("pinho")], rotulo: "Temi" },
  orike: { dot: cor("bomi"), capa: [cor("bomi"), cor("oru")], rotulo: "Orike" },
  kairo: { dot: cor("coral"), capa: [cor("rosa-palido"), cor("coral")], rotulo: "Kairo" },
} as const satisfies Record<string, CoresPersonagem>

/** Cores das obras que não são de um personagem (livro, bíblia, Mundo). */
export const CORES_OBRA = {
  livro: [cor("oru"), cor("temu")],
  epilogo: [cor("paper"), cor("temu")],
  biblia: [cor("mist-200"), cor("solido")],
  mundo: [cor("bomi"), cor("azulfrio")],
} as const satisfies Record<string, readonly [string, string]>

export const characterOrder = [
  "temiku",
  "amara",
  "oruku",
  "beku",
  "obaru",
  "kemdi",
  "temi",
  "orike",
  "kairo",
] as const

export type CharacterKey = (typeof characterOrder)[number]

export type CharacterSlug = CharacterKey

export function isCharacterSlug(value: string): value is CharacterSlug {
  return (characterOrder as readonly string[]).includes(value)
}

/** Cores do personagem, ou null se o slug não for de personagem. */
export function coresDoPersonagem(slug: string): CoresPersonagem | null {
  return isCharacterSlug(slug) ? CORES_PERSONAGEM[slug] : null
}

/**
 * Cor da bolinha de uma obra (IDV-09): a do personagem dono da obra (o livro
 * é a história de Temiku); sem personagem, a mais escura da capa. Usada onde
 * a variável --cor-obra do LeituraShell não chega (sheets em portal).
 */
export function corDaObra(obra: {
  personagem: string | null
  tipo: string
  cores: readonly [string, string]
}): string {
  const dono = obra.personagem ?? (obra.tipo === "capitulo" || obra.tipo === "epilogo" ? "temiku" : null)
  return (dono ? coresDoPersonagem(dono)?.dot : undefined) ?? obra.cores[1]
}
