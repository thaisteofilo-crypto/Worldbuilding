/*
 * Termo do glossário marcado no texto (P3, LEI-08).
 * Assinatura congelada: `GlossarioTermo({ termo, children })`.
 * Gerado por lib/glossary-remark.ts na primeira ocorrência de cada termo.
 * Termo desconhecido: devolve o texto como está.
 *
 * PERF-03: Server Component. A busca no glossário acontece no servidor e só
 * a entrada do termo vai para o cliente (glossario-botao.tsx); a lista
 * inteira de lib/glossary.ts não entra no JS da primeira carga.
 */

import type * as React from "react"

import { getGlossaryEntry } from "@/lib/glossary"
import { GlossarioBotao } from "@/components/lore/glossario-botao"

export function GlossarioTermo({ termo, children }: { termo: string; children: React.ReactNode }) {
  const entrada = getGlossaryEntry(termo)
  if (!entrada) return <>{children}</>
  return <GlossarioBotao entrada={entrada}>{children}</GlossarioBotao>
}
