/*
 * Regras dos endereços dos canais, sem servidor (o campo do admin valida no
 * blur com as mesmas mensagens que o servidor devolve).
 */

export const CHAVES_CANAIS = {
  instagram: "home.instagram_url",
  substack: "home.substack_url",
} as const

export const TAG_CANAIS = "canais"

export type CanalComEndereco = keyof typeof CHAVES_CANAIS

export interface LinksCanais {
  instagram: string | null
  substack: string | null
}

/** Mensagem de erro em linguagem simples, ou null quando o endereço serve (vazio = apagar). */
export function erroEndereco(canal: CanalComEndereco, bruto: string): string | null {
  const v = bruto.trim()
  if (!v) return null
  let url: URL
  try {
    url = new URL(v.includes("://") ? v : `https://${v}`)
  } catch {
    return "Este endereço não parece um link. Copie o endereço da barra do navegador."
  }
  if (url.protocol !== "https:") return "O endereço precisa começar com https://."
  if (canal === "instagram" && !/(^|\.)instagram\.com$/.test(url.hostname)) {
    return "Use o endereço do perfil no Instagram, como https://www.instagram.com/seu.perfil"
  }
  return null
}

/** Endereço normalizado (https://...) ou null se vazio/inválido. */
export function urlDoCanal(canal: CanalComEndereco, bruto: string): string | null {
  const v = bruto.trim()
  if (!v || erroEndereco(canal, v)) return null
  const url = new URL(v.includes("://") ? v : `https://${v}`)
  return url.toString().replace(/\/$/, "")
}
