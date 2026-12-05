/*
 * Portão de senha do site inteiro (pedido da autora, 2026-12-05): enquanto
 * KORU_SENHA_SITE estiver definida, ninguém vê nada sem a senha. Sem a
 * variável, o portão some e o site volta a ser aberto.
 * O cookie guarda o SHA-256 da senha, nunca a senha. Trocar a senha na
 * Vercel derruba todos os acessos antigos. Usado no proxy (edge) e na action.
 */

export const COOKIE_ACESSO = "koru_acesso"
export const ROTA_ACESSO = "/acesso"

export function senhaDoSite(): string | null {
  const s = process.env.KORU_SENHA_SITE
  return s && s.length > 0 ? s : null
}

/**
 * Senha única (pedido da autora, 2026-12-05: "a chave todas iguais por
 * enquanto"): sem Supabase configurado e com a senha do site definida, a
 * mesma senha libera site, estúdio e admin. Quando o Supabase voltar, o
 * admin volta a exigir a conta de admin.
 */
export function senhaUnica(): boolean {
  return (
    senhaDoSite() !== null &&
    !(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY)
  )
}

export async function hashDaSenha(senha: string): Promise<string> {
  const dados = new TextEncoder().encode(`koru:${senha}`)
  const hash = await crypto.subtle.digest("SHA-256", dados)
  return Array.from(new Uint8Array(hash), (b) => b.toString(16).padStart(2, "0")).join("")
}

/** Só caminhos internos (evita redirecionamento aberto). */
export function destinoSeguro(next: string | null | undefined): string {
  return next && next.startsWith("/") && !next.startsWith("//") && !next.startsWith(ROTA_ACESSO) ? next : "/"
}
