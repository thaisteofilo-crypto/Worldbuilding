import { NextResponse } from "next/server"
import { createAdminClient } from "@/lib/supabase/admin"
// Escrita saiu desta rota: a troca de imagens é feita só por /api/admin/imagens (P5, ADM-03).

export async function GET() {
  try {
    const admin = createAdminClient()

    const { data: characters, error } = await admin
      .from("characters")
      .select("*")
      .order("order_index", { ascending: true, nullsFirst: false })
      .order("name")

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json({ characters: characters ?? [] })
  } catch (err) {
    console.error("characters GET:", err)
    return NextResponse.json({ characters: [] })
  }
}
