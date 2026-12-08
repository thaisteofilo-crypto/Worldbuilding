/*
 * Títulos da leitura (R6, TIP-02, TIP-05): os mesmos em livro, contos,
 * bíblia e Mundo.
 * - RotuloCapitulo: o h2 de cada seção. Inter Tight 300 (token
 *   --text-leitura-secao), no eixo esquerdo da coluna; o numeral ("I",
 *   "Regra 01", "Era IV") vira rótulo em caixa alta acima do título, como o
 *   rótulo da obra acima do h1. Bolinha da cor da obra no fim.
 * - SubtituloSecao: o h3 (Hanken 600, --text-leitura-sub), com a mesma
 *   legenda de numeral quando houver.
 * - RotuloObra: a linha curta acima do h1 ("Capítulo II", "Conto de origem").
 * Títulos em CAIXA ALTA no arquivo viram caixa de frase na tela
 * (caixaDeFrase); o id continua o mesmo do sumário (slug do texto original).
 * O ar acima e abaixo vem dos tokens de ritmo (leitura.module.css).
 */

import type { ReactNode } from "react"

import type { Obra } from "@/lib/contracts"
import { CharacterDot } from "@/components/koru/character-dot"
import { coresDoPersonagem } from "@/lib/characters"
import { caixaDeFrase, extractText, romano, separarRotulo, slugify } from "@/components/koru/content-utils"
import styles from "@/components/leitura/leitura.module.css"

/** Numeral + título, ou só o título (caixa de frase). Filhos não textuais passam intactos. */
function TextoDoTitulo({ children }: { children?: ReactNode }) {
  const texto = extractText(children).trim()
  const { numeral, texto: resto } = separarRotulo(texto)
  // Filhos com marcação (link, glossário): mantidos como vieram, sem legenda.
  const soTexto = typeof children === "string" || (Array.isArray(children) && children.every((c) => typeof c === "string"))
  if (!soTexto) return <>{children}</>
  if (numeral && resto) {
    return (
      <>
        <span className={styles.numeral}>{numeral}</span> <span>{resto}</span>
      </>
    )
  }
  return <span>{numeral && !resto ? numeral : caixaDeFrase(texto)}</span>
}

export function RotuloCapitulo({ children, id: idDado }: { children?: ReactNode; id?: string }) {
  const id = idDado ?? (slugify(extractText(children).trim()) || undefined)
  return (
    <h2 id={id} className={styles.secao}>
      <TextoDoTitulo>{children}</TextoDoTitulo>
      <CharacterDot label="" decorativa cor="var(--cor-obra, var(--color-paper))" className={styles.secaoPonto} />
    </h2>
  )
}

export function SubtituloSecao({ children, nivel = 3 }: { children?: ReactNode; nivel?: 3 | 4 }) {
  const id = slugify(extractText(children).trim()) || undefined
  const Tag = nivel === 3 ? "h3" : "h4"
  return (
    <Tag id={id} className={styles.sub}>
      <TextoDoTitulo>{children}</TextoDoTitulo>
    </Tag>
  )
}

/** Personagem dono da cor da obra (o livro é a história de Temiku). */
export function personagemDaObra(obra: Obra): string | null {
  if (obra.personagem) return obra.personagem
  if (obra.tipo === "capitulo" || obra.tipo === "epilogo") return "temiku"
  return null
}

/** Rótulo curto da obra, acima do título. */
export function rotuloDaObra(obra: Obra): string {
  switch (obra.tipo) {
    case "capitulo":
      return `Capítulo ${romano(obra.ordem + 1)}`
    case "epilogo":
      return "A história de Temiku"
    case "conto": {
      const partes = obra.titulo.split(" · ")
      return partes[1] ?? "Conto"
    }
    case "biblia":
      return "Bíblia do Mundo"
    case "mundo":
      // O h1 já é "Bíblia do Mundo" (HEU-13). M8-ENT-01: a entrada fica só no
      // selo "Comece aqui" do 1º card da Bíblia; aqui o rótulo diz onde se está.
      return "O mundo de Korú"
    default:
      return obra.titulo
  }
}

/**
 * Rótulo em caixa alta (R6): um estilo só no site, o token
 * --text-leitura-rotulo (classe `text-leitura-rotulo`, que já traz a família
 * e a caixa alta). Mantido como constante para quem já importava.
 */
export const CLASSE_ROTULO = "text-leitura-rotulo"

/**
 * Rótulo da obra acima do h1 (HIE-03: onde estou). IGUAL nos 4 tipos
 * (TIP-05): ponto + texto, no degrau do corpo e em cor de apoio (HIE-01:
 * 3 degraus de ênfase na 1ª tela). O ponto é o da personagem (livro e
 * contos) ou o ponto vazio da Bíblia, o mesmo que fecha os h2.
 */
export function RotuloObra({ obra }: { obra: Obra }) {
  const personagem = personagemDaObra(obra)
  const nome = personagem ? coresDoPersonagem(personagem)?.rotulo : null
  return (
    <p data-slot="rotulo-obra" className={styles.rotuloObra}>
      {personagem && nome ? (
        <CharacterDot label={nome} personagem={personagem} />
      ) : (
        <CharacterDot label="" decorativa cor="var(--cor-obra, var(--color-paper))" />
      )}
      <span>{rotuloDaObra(obra)}</span>
    </p>
  )
}
