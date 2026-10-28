import "server-only"

/*
 * Completa a peça com o que vem do texto (P7, SOC-02: "tudo vem preenchido").
 * - Conto: o título é a linha "*Korú, <título>*" do começo do texto, quando há.
 * - Frase padrão: primeira frase em prosa do texto (≥ 20 caracteres, sem
 *   marcação), ou a citação do personagem na peça de personagem.
 * Só lê content/ (somente leitura).
 */

import { isCharacterSlug } from "@/lib/characters"
import { FICHAS } from "@/components/lore/fichas"
import { readMarkdown } from "@/lib/content"
import { obraPorSlug } from "@/lib/navigation"

import { MAX_FRASE, pecaBase, type Peca } from "./peca"

function semMarcacao(s: string): string {
  return s
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/[*_`]+/g, "")
    .replace(/"([^"]*)"/g, "“$1”")
    .replace(/\s+/g, " ")
    .trim()
}

/** Primeira frase em prosa do markdown, até MAX_FRASE caracteres. */
function primeiraFrase(markdown: string): string | null {
  const paragrafos = markdown.replace(/^﻿/, "").split(/\n\s*\n/)
  for (const bruto of paragrafos) {
    const p = bruto.trim()
    if (!p || /^(#|\||-|\*|>|\d+\.|<|!\[|---|```)/.test(p)) continue
    const texto = semMarcacao(p)
    if (texto.length < 20) continue
    const frases = texto.match(/[^.!?…]+[.!?…]+["”»]?/g) ?? [texto]
    let saida = ""
    for (const f of frases) {
      const candidata = `${saida} ${f.trim()}`.trim()
      if (candidata.length > MAX_FRASE) break
      saida = candidata
      if (saida.trim().length >= 60) break
    }
    const final = saida.trim()
    if (final) return final
    // primeira frase maior que o limite: corta na última pausa (vírgula,
    // ponto e vírgula, travessão) ou, sem pausa útil, na última palavra inteira
    const corte = texto.slice(0, MAX_FRASE - 1)
    const pausa = Math.max(corte.lastIndexOf(","), corte.lastIndexOf(";"), corte.lastIndexOf(" —"))
    const fim = pausa >= 60 ? pausa : corte.lastIndexOf(" ")
    return corte.slice(0, fim).replace(/[,;:\s—]+$/, "") + "…"
  }
  return null
}

/** Título do conto na linha "*Korú, <título>*" do começo do texto. */
function tituloDoConto(markdown: string): string | null {
  const m = /^\*Korú,\s*([^*\n]+)\*\s*$/m.exec(markdown.slice(0, 1500))
  return m ? m[1].trim() : null
}

const cache = new Map<string, Peca | null>()

/** Peça completa (título do texto + frase padrão). Null se a chave não existe. */
export function resolverPeca(chave: string): Peca | null {
  if (cache.has(chave)) return cache.get(chave)!
  const base = pecaBase(chave)
  let peca: Peca | null = null
  if (base) {
    peca = { ...base, frase: null }
    if (base.chave === "inicio") {
      // a pergunta que abre o manifesto (content/biblia/manifesto.md)
      peca.frase = "Korú nasceu de uma pergunta: e se a memória tivesse peso físico?"
    } else if (base.chave.startsWith("personagens/")) {
      const nome = base.chave.split("/")[1]
      if (isCharacterSlug(nome)) peca.frase = FICHAS[nome].frase
    } else {
      const caminho = obraPorSlug(base.chave)?.caminho
      if (caminho) {
        const doc = readMarkdown(caminho)
        if (base.chave.startsWith("contos/")) {
          const t = tituloDoConto(doc.content)
          if (t) peca.titulo = t
        }
        peca.frase = primeiraFrase(doc.content)
      }
    }
  }
  cache.set(chave, peca)
  return peca
}
