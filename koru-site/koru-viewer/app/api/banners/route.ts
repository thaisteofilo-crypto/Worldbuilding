import { NextResponse } from "next/server"
import { createAdminClient } from "@/lib/supabase/admin"
// Escrita saiu desta rota: a troca de imagens é feita só por /api/admin/imagens (P5, ADM-03).

const HOME_SLOTS = ["hero", "hero-video", "personagens", "personagens-video", "biblia", "biblia-video", "livro", "livro-video", "contos", "contos-video", "footer", "footer-video"]

// Page-level banners for internal Bíblia docs (slug-based)
const BIBLIA_PAGE_SLUGS = ["manifesto", "parte-00", "parte-01", "parte-02", "parte-03", "parte-04", "parte-05", "parte-06", "parte-07", "parte-08", "glossario-de-koru", "glossario-de-lugares"]
const DOC_SLOTS = BIBLIA_PAGE_SLUGS.flatMap((s) => [`doc-${s}`, `doc-${s}-video`])

const BANNER_SLOTS = [...HOME_SLOTS, ...DOC_SLOTS]

export async function GET() {
  try {
    const admin = createAdminClient()

    const { data: files, error } = await admin.storage.from("banners").list("", {
      sortBy: { column: "name", order: "asc" },
    })

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    const banners: Record<string, string> = {}
    for (const file of files || []) {
      const slot = file.name.split(".")[0]
      if (BANNER_SLOTS.includes(slot)) {
        const { data } = admin.storage.from("banners").getPublicUrl(file.name)
        banners[slot] = data.publicUrl
      }
    }

    return NextResponse.json({ banners })
  } catch (err) {
    console.error("banners GET:", err)
    return NextResponse.json({ banners: {} })
  }
}
