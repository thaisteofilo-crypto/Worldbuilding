import { NextRequest, NextResponse } from "next/server"
import { createAdminClient } from "@/lib/supabase/admin"
// Escrita saiu desta rota: a troca de imagens é feita só por /api/admin/imagens (P5, ADM-03).

// GET - fetch all positions or one by key
export async function GET(req: NextRequest) {
  const supabase = createAdminClient()
  const key = req.nextUrl.searchParams.get("key")

  if (key) {
    const { data } = await supabase
      .from("image_positions")
      .select("*")
      .eq("key", key)
      .single()
    return NextResponse.json({ position: data ?? { key, x: 50, y: 50, scale: 1 } })
  }

  const { data } = await supabase
    .from("image_positions")
    .select("*")

  const positions: Record<string, { x: number; y: number; scale: number }> = {}
  for (const row of data ?? []) {
    positions[row.key] = { x: row.x, y: row.y, scale: row.scale }
  }
  return NextResponse.json({ positions })
}
