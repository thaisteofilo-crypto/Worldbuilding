import "server-only"

/*
 * STUB P0 → dono na onda 1: P6 (substitui lib/banners.ts).
 * Assinatura final congelada: `getImagem(slug, uso)`.
 * Retorno neutro: sem imagem enviada; a tela usa a CapaGranulada (IDV-05).
 */

import type { ImagemObra, UsoImagem } from "@/lib/contracts"

export async function getImagem(slug: string, uso: UsoImagem): Promise<ImagemObra | null> {
  void slug
  void uso
  return null
}
