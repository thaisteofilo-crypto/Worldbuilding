import "server-only"

/*
 * URLs de imagem enviadas pela autora (substitui lib/banners.ts).
 * Convenção de nomes nos buckets públicos:
 *   capa       card-images/<slug do catálogo>.<ext>   ex.: card-images/contos/amara.webp
 *   personagem characters/<nome>-frente.<ext>         ex.: characters/amara-frente.webp
 *   home       banners/<slot>.<ext>                   ex.: banners/hero.webp
 *   galeria    gallery/<nome do arquivo>
 * Sem imagem enviada → null e a tela usa o GrafismoDoppler da chave (IDV-05).
 * Dimensões lidas uma vez por arquivo e guardadas em cache (1 dia).
 */

import { unstable_cache } from "next/cache"
import type { ImagemObra, UsoImagem } from "@/lib/contracts"
import { isOffline } from "@/lib/offline"
import { altOffline, lerImagemOffline } from "./imagens-offline"
import { createAdminDb, supabaseConfigurado } from "@/lib/supabase/admin"
import { getObra } from "./catalog"

const BUCKET: Record<UsoImagem, string> = {
  capa: "card-images",
  personagem: "characters",
  home: "banners",
  galeria: "gallery",
}
const EXT = /\.(webp|avif|jpe?g|png)$/i
const SEGURO = /^[a-z0-9][a-z0-9/_-]*(\.[a-z0-9]+)?$/i

function caminhoBase(slug: string, uso: UsoImagem): string {
  return uso === "personagem" ? `${slug}-frente` : slug
}

/** Lê largura e altura do cabeçalho de PNG, JPEG ou WebP (sem dependência). */
function dimensoes(b: Uint8Array): { largura: number; altura: number } | null {
  const dv = new DataView(b.buffer, b.byteOffset, b.byteLength)
  if (b.length > 24 && b[0] === 0x89 && b[1] === 0x50) return { largura: dv.getUint32(16), altura: dv.getUint32(20) }
  if (b.length > 30 && b[0] === 0x52 && b[8] === 0x57) {
    const tipo = String.fromCharCode(b[12], b[13], b[14], b[15])
    if (tipo === "VP8X") return { largura: 1 + (b[24] | (b[25] << 8) | (b[26] << 16)), altura: 1 + (b[27] | (b[28] << 8) | (b[29] << 16)) }
    if (tipo === "VP8 ") return { largura: dv.getUint16(26, true) & 0x3fff, altura: dv.getUint16(28, true) & 0x3fff }
    if (tipo === "VP8L") {
      const v = dv.getUint32(21, true)
      return { largura: (v & 0x3fff) + 1, altura: ((v >> 14) & 0x3fff) + 1 }
    }
  }
  if (b[0] === 0xff && b[1] === 0xd8) {
    let o = 2
    while (o + 9 < b.length) {
      if (b[o] !== 0xff) return null
      const m = b[o + 1]
      const tam = dv.getUint16(o + 2)
      if (m >= 0xc0 && m <= 0xcf && m !== 0xc4 && m !== 0xc8 && m !== 0xcc) {
        return { altura: dv.getUint16(o + 5), largura: dv.getUint16(o + 7) }
      }
      o += 2 + tam
    }
  }
  return null
}

const buscar = unstable_cache(
  async (bucket: string, base: string): Promise<{ url: string; largura: number; altura: number } | null> => {
    const db = createAdminDb()
    const pasta = base.includes("/") ? base.slice(0, base.lastIndexOf("/")) : ""
    const nome = base.slice(base.lastIndexOf("/") + 1)
    const { data: arquivos } = await db.storage.from(bucket).list(pasta, { search: nome, limit: 20 })
    const arquivo = (arquivos ?? []).find((a) => a.name.replace(EXT, "") === nome && EXT.test(a.name))
    if (!arquivo) return null

    const caminho = pasta ? `${pasta}/${arquivo.name}` : arquivo.name
    const versao = arquivo.updated_at ? `?v=${Date.parse(arquivo.updated_at)}` : ""
    const url = db.storage.from(bucket).getPublicUrl(caminho).data.publicUrl + versao

    const resp = await fetch(url, { headers: { Range: "bytes=0-65535" } })
    const d = resp.ok ? dimensoes(new Uint8Array(await resp.arrayBuffer())) : null
    return { url, largura: d?.largura ?? 1200, altura: d?.altura ?? 1600 }
  },
  ["imagens:v1"],
  { revalidate: 86400, tags: ["imagens"] }
)

const buscarAlt = unstable_cache(
  async (bucket: string, nome: string): Promise<string> => {
    const { data } = await createAdminDb().storage.from(bucket).download(nome)
    return data ? (await data.text()).trim().slice(0, 200) : ""
  },
  ["imagens-alt:v1"],
  { revalidate: 86400, tags: ["imagens"] }
)

/* Sem banco (só `next dev` com KORU_OFFLINE=1): a imagem enviada pelo admin nesta sessão (IDV-06). */
function imagemOffline(slug: string, uso: UsoImagem): ImagemObra | null {
  const img = lerImagemOffline(uso, uso === "capa" ? slug.replace("/", "-") : slug)
  if (!img) return null
  const d = dimensoes(img.bytes)
  const url = `data:${img.tipo};base64,${Buffer.from(img.bytes).toString("base64")}`
  return { url, alt: slug.startsWith("slot-") ? altOffline(slug) : "", largura: d?.largura ?? 1200, altura: d?.altura ?? 1600 }
}

export async function getImagem(slug: string, uso: UsoImagem): Promise<ImagemObra | null> {
  if (isOffline()) return imagemOffline(slug, uso)
  if (!supabaseConfigurado() || !SEGURO.test(slug) || slug.includes("..")) return null
  try {
    const achada = await buscar(BUCKET[uso], caminhoBase(slug, uso))
    if (!achada) return null
    const obra = uso === "capa" ? await getObra(slug) : null
    const alt =
      uso === "capa" ? `Capa de ${obra?.titulo ?? slug}` : uso === "personagem"
          ? `Retrato de ${slug.charAt(0).toUpperCase()}${slug.slice(1)}`
          : slug.startsWith("slot-")
            ? await buscarAlt(BUCKET[uso], `${slug}.alt.txt`).catch(() => "")
            : ""
    return { url: achada.url, alt, largura: achada.largura, altura: achada.altura }
  } catch {
    return null
  }
}
