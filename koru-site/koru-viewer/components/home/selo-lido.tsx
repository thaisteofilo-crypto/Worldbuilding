"use client"

/*
 * Selo "lido" da linha do índice: aparece quando a obra passou de 95% neste
 * aparelho (ou quando o servidor já sabe, via `lidoNoServidor`).
 */

import { estaLida, useProgressos } from "./progresso"

export function SeloLido({ slug, lidoNoServidor = false }: { slug: string; lidoNoServidor?: boolean }) {
  const progressos = useProgressos()
  if (!lidoNoServidor && !estaLida(progressos, slug)) return null
  return (
    <span className="inline-flex h-6 items-center rounded-full border border-ink px-2 text-caption uppercase">
      lido
    </span>
  )
}
