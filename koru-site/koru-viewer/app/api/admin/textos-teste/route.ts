import { NextResponse, type NextRequest } from "next/server"

import { memoria } from "@/app/admin/_lib/memoria"
import { listarTextos } from "@/app/admin/_lib/textos"
import { isOffline } from "@/lib/offline"
import { exigirAdmin } from "@/lib/production-guard"

/*
 * Só no modo offline (testes e2e): tira da lista os textos que os testes
 * criaram ("Orçamento …", "Teste …", "E2E …"), para não poluir a entrada do admin
 * (ADM-06). Nunca toca textos canônicos de content/. Em produção, 404.
 */

const PREFIXOS = ["Orçamento ", "Teste ", "E2E "]
/** Os títulos terminam em Date.now(); só sai o que tem mais de 5 min (testes em curso ficam). */
const IDADE_MIN_MS = 5 * 60_000

function velho(titulo: string, agora: number) {
  const m = /(\d{13})$/.exec(titulo)
  return !m || agora - Number(m[1]) > IDADE_MIN_MS
}

export async function DELETE(_req: NextRequest) {
  const negado = await exigirAdmin()
  if (negado) return negado
  if (!isOffline()) return new NextResponse(null, { status: 404 })
  const agora = Date.now()
  const alvo = (await listarTextos()).filter(
    (t) => !t.canonico && PREFIXOS.some((p) => t.titulo.startsWith(p)) && velho(t.titulo, agora)
  )
  for (const t of alvo) memoria().excluidos.add(t.slug)
  return NextResponse.json({ removidos: alvo.length })
}
