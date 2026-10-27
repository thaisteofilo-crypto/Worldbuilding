import { NextRequest, NextResponse } from "next/server"
import { createAdminClient } from "@/lib/supabase/admin"
// Escrita saiu desta rota: a troca de imagens é feita só por /api/admin/imagens (P5, ADM-03).

const META_FILE = ".prompts.json"
const BUCKET = "gallery"

type ImageMeta = { prompt?: string; tags?: string[] }
type MetaMap = Record<string, ImageMeta>

async function readMeta(supabase: ReturnType<typeof createAdminClient>): Promise<MetaMap> {
  const { data, error } = await supabase.storage.from(BUCKET).download(META_FILE)
  if (error || !data) return {}
  try {
    const text = await data.text()
    const raw = JSON.parse(text)
    // Normalize old string format for backward compatibility
    const result: MetaMap = {}
    for (const [key, val] of Object.entries(raw)) {
      if (typeof val === "string") {
        result[key] = { prompt: val, tags: [] }
      } else {
        result[key] = val as ImageMeta
      }
    }
    return result
  } catch {
    return {}
  }
}

// GET - fetch all metadata or one by name
export async function GET(req: NextRequest) {
  const supabase = createAdminClient()
  const name = req.nextUrl.searchParams.get("name")
  const meta = await readMeta(supabase)

  if (name) {
    const entry = meta[name] ?? {}
    return NextResponse.json({
      metadata: { name, prompt: entry.prompt ?? "", tags: entry.tags ?? [] },
    })
  }

  const metadata: Record<string, { prompt: string; tags: string[] }> = {}
  for (const [key, val] of Object.entries(meta)) {
    metadata[key] = { prompt: val.prompt ?? "", tags: val.tags ?? [] }
  }
  return NextResponse.json({ metadata })
}
