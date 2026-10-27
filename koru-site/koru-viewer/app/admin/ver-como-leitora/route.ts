import { draftMode } from "next/headers"
import { NextResponse, type NextRequest } from "next/server"

import { exigirAdmin } from "@/lib/production-guard"

/*
 * "Ver como leitora" (ADM-02): liga o Draft Mode só para a autora e abre o
 * texto no leitor, com o mesmo layout, mesmo que ainda seja rascunho.
 */
export async function GET(request: NextRequest) {
  const negado = await exigirAdmin()
  if (negado) return negado
  const href = request.nextUrl.searchParams.get("href") ?? "/"
  const destino = href.startsWith("/") && !href.startsWith("//") ? href : "/"
  ;(await draftMode()).enable()
  return NextResponse.redirect(new URL(destino, request.url))
}
