import { NextResponse, type NextRequest } from "next/server"

import { definirOculta } from "@/app/admin/_lib/conversas"
import { erroHumano, exigirAdmin } from "@/lib/production-guard"
import { revalidatePublicSite } from "@/lib/revalidate"

/*
 * PATCH /api/admin/conversas/[id]  { oculta: boolean }
 * Aprova (oculta = false) ou oculta uma conversa pública. Só admin (SEG-02).
 */
export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const negado = await exigirAdmin()
  if (negado) return negado

  const { id } = await params
  const { oculta } = await req.json().catch(() => ({}))
  if (!id || typeof oculta !== "boolean") return erroHumano("Não reconheci esta conversa. Recarregue a página.")

  try {
    if (!(await definirOculta(id, oculta))) return erroHumano("Não deu para mudar agora. Tente de novo.", 502)
  } catch {
    return erroHumano("Não deu para mudar agora. Tente de novo.", 503)
  }
  revalidatePublicSite()
  return NextResponse.json({ ok: true, oculta })
}
