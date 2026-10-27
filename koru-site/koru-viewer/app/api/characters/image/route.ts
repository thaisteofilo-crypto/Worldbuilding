import { NextResponse } from "next/server"
import { createAdminClient } from "@/lib/supabase/admin"
// Escrita saiu desta rota: a troca de imagens é feita só por /api/admin/imagens (P5, ADM-03).

// Views: front, profile, back
const VALID_VIEWS = ["front", "profile", "back"]

// Build Supabase Storage public URL statically — avoids N+1 getPublicUrl() calls in loops.
function storagePublicUrl(bucket: string, filename: string): string {
  const base = process.env.NEXT_PUBLIC_SUPABASE_URL
  return `${base}/storage/v1/object/public/${bucket}/${filename}`
}

export async function GET() {
  try {
    const admin = createAdminClient()

    const { data: files, error } = await admin.storage.from("characters").list("", {
      sortBy: { column: "name", order: "asc" },
    })

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    // Build a map: { slug: { front: url, profile: url, back: url } }
    const images: Record<string, Record<string, string>> = {}

    for (const file of files ?? []) {
      if (file.name.startsWith(".")) continue
      const nameWithoutExt = file.name.replace(/\.[^.]+$/, "")
      // Match pattern: slug-view
      const lastDash = nameWithoutExt.lastIndexOf("-")
      if (lastDash === -1) continue

      const view = nameWithoutExt.slice(lastDash + 1)
      const slug = nameWithoutExt.slice(0, lastDash)

      if (!VALID_VIEWS.includes(view)) continue

      if (!images[slug]) images[slug] = {}
      images[slug][view] = storagePublicUrl("characters", file.name)
    }

    return NextResponse.json({ images })
  } catch {
    return NextResponse.json({ error: "Serviço indisponível." }, { status: 503 })
  }
}
