/*
 * Dados de uma peça social (P7, SOC-01/SOC-02). Seguro para o cliente: não
 * lê o disco. O que depende do texto (título do conto, frase padrão) vem de
 * lib/social/conteudo.ts, só no servidor.
 *
 * Chave da peça = chave do catálogo (lib/navigation.ts) ou uma das extras:
 *   "livro/01", "livro/epilogo", "contos/amara", "biblia/parte-01", "mundo",
 *   "personagens/amara", "inicio" (home).
 */

import { type CharacterSlug, CORES_OBRA, CORES_PERSONAGEM, isCharacterSlug } from "@/lib/characters"
import { FICHAS, especieCurta } from "@/components/lore/fichas"
import { MUNDO, obraPorSlug } from "@/lib/navigation"

export type FormatoPeca = "feed" | "story" | "og"

export const FORMATOS: Record<FormatoPeca, { largura: number; altura: number; nome: string }> = {
  feed: { largura: 1080, altura: 1350, nome: "Feed" },
  story: { largura: 1080, altura: 1920, nome: "Story" },
  og: { largura: 1200, altura: 630, nome: "Link" },
}

export const ORDEM_FORMATOS: readonly FormatoPeca[] = ["feed", "story", "og"]

export function ehFormato(v: string): v is FormatoPeca {
  return v === "feed" || v === "story" || v === "og"
}

/** Limite da frase editável (cabe inteira em todos os formatos a ≥ 32px). */
export const MAX_FRASE = 180

export interface PecaBase {
  chave: string
  /** Rota pública da obra (destino do link com UTM). */
  href: string
  /** Rótulo curto em caixa alta no topo ("Conto de origem"). */
  rotulo: string
  /** Título da peça (pode ser trocado pelo título do texto no servidor). */
  titulo: string
  /** Personagem da bolinha; null quando não há. */
  personagem: CharacterSlug | null
  /** Cores A (clara, topo) e B da capa, em `var(--color-*)`. */
  cores: readonly [string, string]
  dissolucao: boolean
  /** Texto ao lado da bolinha; sem ele, o nome do personagem. */
  credito?: string
}

export interface Peca extends PecaBase {
  /** Frase padrão (primeira frase do texto ou citação do personagem). */
  frase: string | null
}

function divide(titulo: string): [string, string | null] {
  const i = titulo.indexOf(" · ")
  return i < 0 ? [titulo, null] : [titulo.slice(0, i), titulo.slice(i + 3)]
}

const capitaliza = (s: string) => s.charAt(0).toUpperCase() + s.slice(1).toLowerCase()

/** Resolve a chave da peça. Null quando não existe. */
export function pecaBase(chave: string): PecaBase | null {
  const limpa = chave.replace(/^\/+|\/+$/g, "")

  if (limpa === "inicio" || limpa === "") {
    return {
      chave: "inicio",
      href: "/",
      rotulo: "Livro e contos",
      titulo: "Um mundo cuja física é memória",
      personagem: null,
      cores: CORES_OBRA.mundo,
      dissolucao: false,
    }
  }

  if (limpa.startsWith("personagens/")) {
    const nome = limpa.slice("personagens/".length)
    if (!isCharacterSlug(nome)) return null
    const c = CORES_PERSONAGEM[nome]
    return {
      chave: limpa,
      href: `/personagens/${nome}`,
      rotulo: "Personagem",
      titulo: FICHAS[nome].nome,
      credito: especieCurta(nome),
      personagem: nome,
      cores: c.capa,
      dissolucao: "dissolucao" in c && Boolean(c.dissolucao),
    }
  }

  const obra = limpa === MUNDO.slug ? MUNDO : obraPorSlug(limpa)
  if (!obra) return null

  const base = { chave: obra.slug, href: obra.href, cores: obra.cores, dissolucao: false }
  switch (obra.tipo) {
    case "capitulo":
      return {
        ...base,
        rotulo: `Livro · Capítulo ${Number(obra.slug.split("/")[1])}`,
        titulo: obra.titulo,
        personagem: "temiku",
      }
    case "epilogo":
      return { ...base, rotulo: "Livro", titulo: obra.titulo, personagem: "temiku" }
    case "conto": {
      const [nome, tipo] = divide(obra.titulo)
      const p = obra.personagem
      return {
        ...base,
        rotulo: tipo ? capitaliza(tipo) : "Conto",
        titulo: nome,
        personagem: p,
        dissolucao: p ? "dissolucao" in CORES_PERSONAGEM[p] : false,
      }
    }
    case "biblia": {
      const [area, titulo] = divide(obra.titulo)
      return titulo
        ? { ...base, rotulo: `Bíblia · ${area}`, titulo, personagem: null }
        : { ...base, rotulo: "Bíblia", titulo: area, personagem: null }
    }
    case "mundo":
      return { ...base, rotulo: "Mundo", titulo: "O mundo de Korú", personagem: null }
  }
}

/** Nome do personagem da peça (para a linha de crédito e o alt). */
export function nomePersonagem(p: CharacterSlug | null): string | null {
  return p ? CORES_PERSONAGEM[p].rotulo : null
}

/** Nome de arquivo do download: "koru-contos-amara-feed.png". */
export function nomeArquivo(chave: string, formato: FormatoPeca): string {
  return `koru-${chave.replace(/[^a-z0-9]+/gi, "-").replace(/^-|-$/g, "")}-${formato}.png`
}

/** Caminho da rota de imagem (relativo ao site). */
export function caminhoImagem(
  chave: string,
  formato: FormatoPeca,
  frase?: string | null,
  { mini = false }: { mini?: boolean } = {}
): string {
  const q = [frase === undefined ? null : `frase=${encodeURIComponent(frase ?? "")}`, mini ? "mini" : null].filter(Boolean)
  return `/og/${formato}/${chave}${q.length ? `?${q.join("&")}` : ""}`
}
