import { NextResponse } from 'next/server'
import { isGitHubConfigured } from './github-writer'
import { AcessoNegado, requireAdmin } from './auth/require-admin'

/**
 * Porta de entrada de toda rota de escrita ou de IA (SEG-02).
 * Chama `requireAdmin()` (contrato P6) e devolve a resposta de recusa pronta,
 * em português e sem código técnico na mensagem; `null` quando pode seguir.
 *
 *   const negado = await exigirAdmin()
 *   if (negado) return negado
 */
export async function exigirAdmin(): Promise<NextResponse | null> {
  try {
    await requireAdmin()
    return null
  } catch (erro) {
    const mensagem =
      erro instanceof AcessoNegado
        ? 'Só a autora pode fazer isso. Entre com a sua conta e tente de novo.'
        : 'Não deu para confirmar o seu acesso. Entre de novo e tente outra vez.'
    return NextResponse.json({ error: mensagem }, { status: 403 })
  }
}

/** Resposta de erro humana (HEU-05): frase com 1 ação, sem código nem stack. */
export function erroHumano(mensagem: string, status = 400) {
  return NextResponse.json({ error: mensagem }, { status })
}

/**
 * Bloqueia operações de escrita em produção quando não há fallback de
 * persistência configurado (GitHub API). Rotas que já têm fallback explícito
 * devem chamar `blockInProduction({ allowGitHub: true })` para permitir o
 * fluxo GitHub-backed.
 */
export function blockInProduction(opts?: { allowGitHub?: boolean }) {
  if (process.env.NODE_ENV !== 'production') return null

  if (opts?.allowGitHub && isGitHubConfigured()) return null

  return NextResponse.json(
    { error: 'Esta mudança só pode ser feita no computador de edição. Abra o site por lá e tente de novo.' },
    { status: 503 },
  )
}
