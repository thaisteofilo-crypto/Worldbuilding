/*
 * Link marcado das peças e dos canais (P7, SOC-02; ANL-01 lê no page_viewed).
 *
 *   utm_source   = a rede onde o link vai ser colado (instagram, whatsapp,
 *                  threads, x, facebook, linkedin, substack, newsletter)
 *   utm_medium   = social (redes) | newsletter (Substack e newsletter)
 *   utm_campaign = chave da obra com "/" trocado por "-" ("contos-amara")
 *   utm_content  = onde o link nasceu ("post", "bio", "substack"), quando informado
 *
 * `obraDaCampanha()` faz o caminho de volta (campanha → chave da obra).
 */

export const REDES_LINK = ["instagram", "whatsapp", "threads", "x", "facebook", "linkedin"] as const
export type RedeSocial = (typeof REDES_LINK)[number]
export type OrigemLink = RedeSocial | "substack" | "newsletter"

/** Nome para a interface ("X" e não "x"). */
export const NOME_REDE: Record<OrigemLink, string> = {
  instagram: "Instagram",
  whatsapp: "WhatsApp",
  threads: "Threads",
  x: "X",
  facebook: "Facebook",
  linkedin: "LinkedIn",
  substack: "Substack",
  newsletter: "Newsletter",
}

function meioDe(origem: OrigemLink): "social" | "newsletter" {
  return origem === "substack" || origem === "newsletter" ? "newsletter" : "social"
}

/** "contos/amara" → "contos-amara". */
function campanhaDe(chave: string): string {
  return chave.replace(/\//g, "-")
}

/**
 * "contos-amara" → "contos/amara"; "livro-01" → "livro/01"; "mundo" → "mundo".
 * Só o primeiro "-" vira "/" (as seções não têm hífen; os nomes podem ter:
 * "biblia-glossario-de-koru" → "biblia/glossario-de-koru"). null se vazio.
 */
export function obraDaCampanha(campanha: string | null | undefined): string | null {
  const c = (campanha ?? "").trim().toLowerCase()
  if (!c) return null
  const m = /^(livro|contos|biblia|personagens)-(.+)$/.exec(c)
  return m ? `${m[1]}/${m[2]}` : c
}

/** URL absoluta do site (NEXT_PUBLIC_SITE_URL, ou a origem atual no navegador). */
function origemDoSite(): string {
  const env = process.env.NEXT_PUBLIC_SITE_URL
  if (env) return env.replace(/\/+$/, "")
  if (typeof window !== "undefined") return window.location.origin
  return "http://localhost:3000"
}

/** Link da obra com os parâmetros UTM (content só quando informado). */
export function linkComUtm(
  href: string,
  chave: string,
  {
    origem = "instagram",
    base = origemDoSite(),
    conteudo,
  }: { origem?: OrigemLink; base?: string; conteudo?: string } = {}
): string {
  const url = new URL(href, base)
  url.searchParams.set("utm_source", origem)
  url.searchParams.set("utm_medium", meioDe(origem))
  url.searchParams.set("utm_campaign", campanhaDe(chave))
  if (conteudo) url.searchParams.set("utm_content", conteudo)
  return url.toString()
}
