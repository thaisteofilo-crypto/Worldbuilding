import { NextResponse } from "next/server"

import { saudeDoSite } from "@/app/admin/_lib/saude"
import { exigirAdmin } from "@/lib/production-guard"

/*
 * Saúde do site (ADM-04), só para a autora: a mesma leitura da linha da
 * entrada, protegida por requireAdmin(). Sem login: 401/403 e nada do estado.
 */
export const dynamic = "force-dynamic"

export async function GET() {
  const negado = await exigirAdmin()
  if (negado) return negado
  return NextResponse.json(await saudeDoSite(), { headers: { "Cache-Control": "no-store" } })
}
