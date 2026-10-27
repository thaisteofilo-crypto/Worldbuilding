import { NextResponse } from "next/server"
import { createAdminClient } from "@/lib/supabase/admin"
// Escrita saiu desta rota: a troca de imagens é feita só por /api/admin/imagens (P5, ADM-03).

// Build Supabase Storage public URL statically — avoids N+1 getPublicUrl() calls in loops.
function storagePublicUrl(bucket: string, filename: string): string {
  const base = process.env.NEXT_PUBLIC_SUPABASE_URL
  return `${base}/storage/v1/object/public/${bucket}/${filename}`
}

export async function GET() {
  try {
    const admin = createAdminClient()

    const { data: files, error } = await admin.storage.from("gallery").list("", {
      sortBy: { column: "created_at", order: "desc" },
    })

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    const images = (files ?? [])
      .filter((f) => !f.name.startsWith("."))
      .map((f) => ({
        name: f.name,
        url: storagePublicUrl("gallery", f.name),
        created_at: f.created_at,
      }))

    return NextResponse.json({ images })
  } catch (err) {
    console.error("gallery GET:", err)
    return NextResponse.json({ images: [] })
  }
}
