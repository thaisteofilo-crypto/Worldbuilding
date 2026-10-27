/*
 * Rótulos curtos das obras na home (sem números: HOME-02, LEI-05).
 */

import type { Obra } from "@/lib/contracts"
import { CORES_PERSONAGEM } from "@/lib/characters"

/** Nome curto: "Amara · Conto de Origem" → "Amara"; demais obras, o título. */
export function tituloCurto(obra: Obra): string {
  return obra.tipo === "conto" ? obra.titulo.split(" · ")[0] : obra.titulo
}

/** Forma da obra: "O Livro", "Conto de origem", "Bíblia", "Personagens, bíblia e galeria". */
export function formaDe(obra: Obra): string {
  switch (obra.tipo) {
    case "capitulo":
    case "epilogo":
      return "O Livro"
    case "conto": {
      const forma = obra.titulo.split(" · ")[1]
      return forma ? forma.charAt(0) + forma.slice(1).toLowerCase() : "Conto"
    }
    case "biblia":
      return "Bíblia"
    case "mundo":
      return "Personagens, bíblia e galeria"
  }
}

/** Cor da bolinha da obra (token): a do personagem, ou a mais escura da capa. */
export function corDaBolinha(obra: Obra): string {
  return obra.personagem ? CORES_PERSONAGEM[obra.personagem].dot : obra.cores[1]
}

/** Nome acessível da bolinha: o personagem ou a seção. */
export function rotuloDaBolinha(obra: Obra): string {
  return obra.personagem ? CORES_PERSONAGEM[obra.personagem].rotulo : formaDe(obra)
}

/** Variante da capa: "dissolução" só para quem tem (Amara). */
export function varianteDaCapa(obra: Obra): "padrao" | "dissolucao" {
  if (!obra.personagem) return "padrao"
  const cores = CORES_PERSONAGEM[obra.personagem] as { dissolucao?: boolean }
  return cores.dissolucao ? "dissolucao" : "padrao"
}
