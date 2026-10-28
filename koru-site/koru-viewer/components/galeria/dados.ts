import "server-only"

/*
 * Dados da galeria (P3, MUN-04). Lê o bucket público "gallery" e as tags de
 * ".prompts.json" (gravadas pelo admin). Em KORU_OFFLINE=1 (só em dev) devolve
 * amostras geradas por /galeria/amostra/[n], para testar sem Supabase.
 */

import { isOffline } from "@/lib/offline"
import { createAdminDb, supabaseConfigurado } from "@/lib/supabase/admin"

export interface ImagemGaleria {
  nome: string
  url: string
  /** Texto alternativo curto. */
  alt: string
  tags: string[]
}

export interface Galeria {
  imagens: ImagemGaleria[]
  /** Tags em uso, em ordem alfabética. */
  tags: string[]
}

const BUCKET = "gallery"
const META = ".prompts.json"

/** "cena-rimba-ngozi.jpg" → "Cena rimba ngozi"; nomes gerados viram "Cena do Akwu". */
function altDoNome(nome: string): string {
  const base = nome.replace(/\.[^.]+$/, "").replace(/[-_]+/g, " ").trim()
  if (!base || /^cena \d+$/i.test(base) || /^\d+$/.test(base)) return "Cena do Akwu"
  return base.charAt(0).toUpperCase() + base.slice(1)
}

function urlPublica(nome: string): string {
  const base = process.env.NEXT_PUBLIC_SUPABASE_URL ?? ""
  return `${base}/storage/v1/object/public/${BUCKET}/${encodeURIComponent(nome)}`
}

function juntarTags(imagens: ImagemGaleria[]): string[] {
  return [...new Set(imagens.flatMap((i) => i.tags))].sort((a, b) => a.localeCompare(b, "pt-BR"))
}

const AMOSTRAS: { alt: string; tags: string[] }[] = [
  { alt: "Rimba Ngozi sob luz Oru", tags: ["Floresta"] },
  { alt: "Bomi Veh vivo, lilás", tags: ["Bomi Veh"] },
  { alt: "Planície do Bomi-Weh", tags: ["Planície"] },
  { alt: "Raízes de Orike", tags: ["Floresta"] },
  { alt: "Círculo Azul-Frio", tags: ["Bomi Veh"] },
  { alt: "Teto do Akwu em Temu", tags: ["Planície"] },
  { alt: "Jobi-Ariku de Orunjó", tags: [] },
]

function amostras(): Galeria {
  const imagens = AMOSTRAS.map((a, i) => ({
    nome: `amostra-${i + 1}`,
    // Capa Doppler com grão, variação própria por amostra (IDV-05, MUN-04).
    url: `/grafismo/galeria/amostra-${i + 1}.svg`,
    alt: a.alt,
    tags: a.tags,
  }))
  return { imagens, tags: juntarTags(imagens) }
}

export async function getGaleria(): Promise<Galeria> {
  if (isOffline()) return amostras()
  // Sem banco configurado (preview, CI): galeria vazia, com o estado desenhado.
  if (!supabaseConfigurado()) return { imagens: [], tags: [] }

  const admin = createAdminDb()
  const [lista, meta] = await Promise.all([
    admin.storage.from(BUCKET).list("", { sortBy: { column: "created_at", order: "desc" } }),
    admin.storage.from(BUCKET).download(META),
  ])
  if (lista.error) throw new Error("Falha ao ler a galeria")

  let tagsPorNome: Record<string, string[]> = {}
  if (meta.data) {
    try {
      const bruto = JSON.parse(await meta.data.text()) as Record<string, unknown>
      tagsPorNome = Object.fromEntries(
        Object.entries(bruto).map(([nome, v]) => {
          const tags = typeof v === "object" && v && Array.isArray((v as { tags?: unknown }).tags)
            ? ((v as { tags: unknown[] }).tags.filter((t) => typeof t === "string") as string[])
            : []
          return [nome, tags]
        })
      )
    } catch {
      tagsPorNome = {}
    }
  }

  const imagens = (lista.data ?? [])
    .filter((f) => !f.name.startsWith(".") && /\.(jpe?g|png|webp|avif|gif)$/i.test(f.name))
    .map((f) => ({ nome: f.name, url: urlPublica(f.name), alt: altDoNome(f.name), tags: tagsPorNome[f.name] ?? [] }))

  return { imagens, tags: juntarTags(imagens) }
}
