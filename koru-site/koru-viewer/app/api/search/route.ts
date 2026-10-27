import { NextRequest, NextResponse } from "next/server"

import { getPublicados } from "@/lib/data/catalog"
import { buscar } from "./indice"

/*
 * GET /api/search?q=termo (P4, MUN-06)
 * Resultados agrupados (Livro, Contos, Mundo), só do que está no ar.
 * Índice em memória: ver ./indice.ts. Meta: p95 ≤ 300ms.
 */

export const runtime = "nodejs"

const MAX_CONSULTA = 80

export async function GET(request: NextRequest) {
  const q = (request.nextUrl.searchParams.get("q") ?? "").trim().slice(0, MAX_CONSULTA)
  if (q.length < 2) return NextResponse.json({ consulta: q, grupos: [] })

  try {
    const publicados = await getPublicados()
    const resposta = buscar(q, publicados)
    return NextResponse.json(resposta, {
      headers: { "Cache-Control": "private, max-age=60" },
    })
  } catch (erro) {
    console.error("[search]", erro)
    return NextResponse.json({ erro: "A busca não respondeu agora." }, { status: 503 })
  }
}
