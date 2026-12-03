import "server-only"

import { getCatalogo } from "@/lib/data/catalog"

import type { PortasEditoriais } from "./portas"

/** Lê o catálogo publicado e diz quais portas de leitura existem agora (FLX-01). */
export async function lerPortasEditoriais(): Promise<PortasEditoriais> {
  const catalogo = await getCatalogo()
  const noAr = catalogo.filter((o) => o.estado === "no_ar")
  const capitulo = noAr.find((o) => o.slug.startsWith("livro/"))
  return {
    contos: noAr.some((o) => o.slug.startsWith("contos/")),
    livro: capitulo ? capitulo.href : null,
  }
}
