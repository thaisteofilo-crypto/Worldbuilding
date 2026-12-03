import "server-only"

import type { UsoImagem } from "@/lib/contracts"
import { CORES_OBRA, characterOrder, coresDoPersonagem } from "@/lib/characters"
import { FICHAS } from "@/components/lore/fichas"
import { CATALOGO } from "@/lib/navigation"
import { imagensOfflineDe } from "@/lib/data/imagens-offline"
import { isOffline } from "@/lib/offline"
import { createAdminDb } from "@/lib/supabase/admin"
import { memoria } from "./memoria"

/*
 * Imagens do site num lugar só (ADM-03): capas, personagens, home e galeria.
 * Cada uso tem um bucket (os mesmos do leitor). Trocar ou tirar uma imagem
 * nunca apaga: a anterior vai para `.arquivo/` no mesmo bucket e o toast
 * oferece "Desfazer" (HEU-03). Sem imagem, o leitor usa a capa gerada.
 */

export const BUCKET: Record<UsoImagem, string> = {
  capa: "card-images",
  personagem: "characters",
  home: "banners",
  galeria: "gallery",
}

export const PASTA_ARQUIVO = ".arquivo"

export const TITULO_USO: Record<UsoImagem, string> = {
  capa: "Capas dos textos",
  personagem: "Personagens",
  home: "Home do site",
  galeria: "Galeria",
}

interface ItemImagem {
  chave: string
  titulo: string
  /** Cores da capa gerada (fallback). */
  cores: readonly [string, string]
  url: string | null
  /** Texto alternativo editável (só espaços de imagem `slot-*`, IDV-06). */
  alt?: string
}

const HOME = [
  { chave: "home-livro", titulo: "Cartão do Livro", cores: CORES_OBRA.livro },
  { chave: "home-contos", titulo: "Cartão dos Contos", cores: CORES_OBRA.mundo },
  { chave: "home-mundo", titulo: "Cartão do Mundo", cores: CORES_OBRA.biblia },
  // Espaços de imagem do site (IDV-06): lidos por components/koru/ilustracao-slot.tsx.
  { chave: "slot-banner-home", titulo: "Banner do topo da home", cores: CORES_OBRA.mundo },
  { chave: "slot-inicio", titulo: "Abertura da página inicial", cores: CORES_OBRA.livro },
  { chave: "slot-livro", titulo: "Abertura do Livro", cores: CORES_OBRA.livro },
  { chave: "slot-contos", titulo: "Abertura dos Contos", cores: CORES_OBRA.mundo },
  { chave: "slot-mundo", titulo: "Abertura do Mundo", cores: CORES_OBRA.mundo },
  { chave: "slot-entrar", titulo: "Tela de entrar", cores: CORES_OBRA.biblia },
  { chave: "slot-vazio", titulo: "Aviso de lista vazia", cores: CORES_OBRA.biblia },
  { chave: "slot-nao-encontrado", titulo: "Página não encontrada", cores: CORES_OBRA.biblia },
  { chave: "slot-manutencao", titulo: "Manutenção", cores: CORES_OBRA.biblia },
] as const

/*
 * Texto alternativo dos espaços de imagem (IDV-06): arquivo `<chave>.alt.txt`
 * ao lado da imagem no bucket banners (lido por lib/data/images.ts);
 * offline, fica em memória nesta sessão.
 */
export const LIMITE_ALT = 200
export function altsOffline(): Map<string, string> {
  const g = globalThis as unknown as { __korualts?: Map<string, string> }
  return (g.__korualts ??= new Map())
}
export function nomeAlt(chave: string) {
  return `${chave}.alt.txt`
}
async function altsNoBucket(): Promise<Map<string, string>> {
  if (isOffline()) return altsOffline()
  const mapa = new Map<string, string>()
  try {
    const admin = createAdminDb()
    await Promise.all(
      HOME.filter((h) => h.chave.startsWith("slot-")).map(async (h) => {
        const { data } = await admin.storage.from(BUCKET.home).download(nomeAlt(h.chave))
        if (data) mapa.set(h.chave, (await data.text()).trim())
      })
    )
  } catch {
    /* sem banco: alt vazio */
  }
  return mapa
}

/** Nome do arquivo no bucket para a chave (sem extensão). */
export function baseArquivo(uso: UsoImagem, chave: string) {
  return uso === "personagem" ? `${chave}-retrato` : chave
}

async function arquivosNoBucket(uso: UsoImagem): Promise<Map<string, string>> {
  const mapa = new Map<string, string>()
  if (isOffline()) {
    // Sem banco: o que foi enviado nesta sessão (mesma memória que o leitor lê, IDV-06).
    for (const [chave, img] of imagensOfflineDe(uso)) {
      mapa.set(baseArquivo(uso, chave), `data:${img.tipo};base64,${Buffer.from(img.bytes).toString("base64")}`)
    }
    return mapa
  }
  try {
    const admin = createAdminDb()
    const { data } = await admin.storage.from(BUCKET[uso]).list("", { limit: 1000 })
    const base = process.env.NEXT_PUBLIC_SUPABASE_URL
    for (const f of data ?? []) {
      if (!f.id || f.name.startsWith(".")) continue
      const semExt = f.name.replace(/\.[^.]+$/, "")
      const v = f.updated_at ? `?v=${Date.parse(f.updated_at)}` : ""
      mapa.set(semExt, `${base}/storage/v1/object/public/${BUCKET[uso]}/${encodeURIComponent(f.name)}${v}`)
    }
  } catch {
    /* sem banco: todas caem na capa gerada */
  }
  return mapa
}

export async function itensDe(uso: UsoImagem): Promise<ItemImagem[]> {
  const arquivos = await arquivosNoBucket(uso)
  const url = (chave: string) => arquivos.get(baseArquivo(uso, chave)) ?? null

  if (uso === "capa") {
    return [...CATALOGO.livro, ...CATALOGO.contos, ...CATALOGO.biblia].map((o) => {
      const chave = o.slug.replace("/", "-")
      return { chave, titulo: o.titulo, cores: o.cores, url: url(chave) }
    })
  }
  if (uso === "personagem") {
    return characterOrder.map((slug) => ({
      chave: slug,
      titulo: FICHAS[slug].nome,
      cores: coresDoPersonagem(slug)?.capa ?? CORES_OBRA.mundo,
      url: url(slug),
    }))
  }
  if (uso === "home") {
    const alts = await altsNoBucket()
    return HOME.map((h) => ({
      ...h,
      url: url(h.chave),
      ...(h.chave.startsWith("slot-") ? { alt: alts.get(h.chave) ?? "" } : {}),
    }))
  }

  // Galeria: o que estiver no bucket (e, offline, o que foi enviado nesta sessão).
  const chaves = new Set(arquivos.keys())
  if (isOffline()) {
    for (const [k, v] of memoria().imagens) {
      if (k.startsWith("galeria:") && !v.arquivada) chaves.add(k.slice(8))
    }
  }
  return [...chaves].map((chave) => ({ chave, titulo: chave.replace(/-/g, " "), cores: CORES_OBRA.mundo, url: url(chave) }))
}

export function ehUso(v: string): v is UsoImagem {
  return v === "capa" || v === "personagem" || v === "home" || v === "galeria"
}
