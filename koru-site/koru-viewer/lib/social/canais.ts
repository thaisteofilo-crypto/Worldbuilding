import "server-only"

import { unstable_cache } from "next/cache"

import { readLocalState } from "@/lib/local-state"
import { isOffline } from "@/lib/offline"
import { createAdminDb, supabaseConfigurado } from "@/lib/supabase/admin"
import { CHAVES_CANAIS, TAG_CANAIS, urlDoCanal, type LinksCanais } from "./canais-regras"

/*
 * Endereços dos canais (R6, ADM-14, FLX-02): o perfil do Instagram e a
 * publicação do Substack. Vale o que a autora informou em Admin → Conexões
 * (site_content, chaves home.*); sem isso, a variável de ambiente
 * (NEXT_PUBLIC_KORU_INSTAGRAM_URL / NEXT_PUBLIC_KORU_SUBSTACK_URL).
 * Sem endereço https válido: null (o convite/link some, nunca link quebrado).
 * Uso no leitor: `const { substack } = await lerLinksCanais()` →
 * <ConviteSubstack href={linkSubstack(substack)} />.
 */

const doBanco = unstable_cache(
  async (): Promise<Record<string, string>> => {
    if (isOffline() || !supabaseConfigurado()) return {}
    try {
      const { data } = await createAdminDb()
        .from("site_content")
        .select("key, value")
        .in("key", [CHAVES_CANAIS.instagram, CHAVES_CANAIS.substack])
      const saida: Record<string, string> = {}
      for (const r of data ?? []) if (r.key && r.value !== null) saida[r.key] = r.value
      return saida
    } catch {
      return {}
    }
  },
  ["canais:v1"],
  { tags: [TAG_CANAIS], revalidate: 300 }
)

export async function lerLinksCanais(): Promise<LinksCanais & { origem: { instagram: "admin" | "ambiente" | null; substack: "admin" | "ambiente" | null } }> {
  const valores = { ...(await doBanco()), ...readLocalState() }
  const resolver = (canal: "instagram" | "substack", env: string | undefined) => {
    const doAdmin = urlDoCanal(canal, valores[CHAVES_CANAIS[canal]] ?? "")
    if (doAdmin) return { url: doAdmin, origem: "admin" as const }
    const doAmbiente = urlDoCanal(canal, env ?? "")
    return { url: doAmbiente, origem: doAmbiente ? ("ambiente" as const) : null }
  }
  const ig = resolver("instagram", process.env.NEXT_PUBLIC_KORU_INSTAGRAM_URL)
  const ss = resolver("substack", process.env.NEXT_PUBLIC_KORU_SUBSTACK_URL)
  return { instagram: ig.url, substack: ss.url, origem: { instagram: ig.origem, substack: ss.origem } }
}

/**
 * Só o endereço do Substack (FLX-02), para o leitor: a home e o fim de texto
 * usam o MESMO valor que Conexões mostra (admin vence a variável de ambiente).
 * Uso: `<ConviteSubstack href={linkSubstack(await lerLinkSubstack())} />`.
 */
export async function lerLinkSubstack(): Promise<string | null> {
  return (await lerLinksCanais()).substack
}
