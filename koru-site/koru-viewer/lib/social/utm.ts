/*
 * Link com UTM das peças sociais (P7, SOC-02; ANL-01 lê no page_viewed).
 *
 *   utm_source   = instagram (padrão) | outra rede
 *   utm_medium   = social
 *   utm_campaign = chave da obra com "/" trocado por "-" ("contos-amara")
 *
 * `obraDaCampanha()` faz o caminho de volta para o painel "De onde vieram".
 */

type OrigemSocial = "instagram" | "facebook" | "linkedin" | "x" | "whatsapp" | "threads"

const UTM_MEDIUM = "social"

/** "contos/amara" → "contos-amara". */
function campanhaDe(chave: string): string {
  return chave.replace(/\//g, "-")
}

/** URL absoluta do site (NEXT_PUBLIC_SITE_URL, ou a origem atual no navegador). */
function origemDoSite(): string {
  const env = process.env.NEXT_PUBLIC_SITE_URL
  if (env) return env.replace(/\/+$/, "")
  if (typeof window !== "undefined") return window.location.origin
  return "http://localhost:3000"
}

/** Link da obra com os três parâmetros UTM. */
export function linkComUtm(
  href: string,
  chave: string,
  { origem = "instagram", base = origemDoSite() }: { origem?: OrigemSocial; base?: string } = {}
): string {
  const url = new URL(href, base)
  url.searchParams.set("utm_source", origem)
  url.searchParams.set("utm_medium", UTM_MEDIUM)
  url.searchParams.set("utm_campaign", campanhaDe(chave))
  return url.toString()
}
