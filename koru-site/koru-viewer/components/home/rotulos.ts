/*
 * Rótulos curtos das obras na home (sem números: HOME-02, LEI-05).
 */

import type { Obra } from "@/lib/contracts"
import { CORES_PERSONAGEM } from "@/lib/characters"

/** Nome curto: "Amara · Conto de Origem" → "Amara"; demais obras, o título. */
export function tituloCurto(obra: Obra): string {
  return obra.tipo === "conto" ? obra.titulo.split(" · ")[0] : obra.titulo
}

/** Cor da bolinha da obra (token): a do personagem, ou a mais escura da capa. */
export function corDaBolinha(obra: Obra): string {
  return obra.personagem ? CORES_PERSONAGEM[obra.personagem].dot : obra.cores[1]
}
