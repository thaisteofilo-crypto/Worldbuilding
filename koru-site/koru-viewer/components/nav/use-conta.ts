"use client"

/*
 * Estado da conta para o cabeçalho e o menu (P4): a inicial de quem entrou,
 * ou null. Lê a sessão do Supabase no navegador e acompanha entrar/sair.
 * Sem sessão (ou no modo offline) devolve null e o cabeçalho mostra "Entrar".
 *
 * O cliente do Supabase (~40 KB gzip) só é baixado quando há cookie de
 * sessão: a visitante sem conta não paga por ele (PERF-03).
 */

import * as React from "react"

interface Conta {
  inicial: string
  nome: string
}

type UsuarioMinimo = { email?: string | null; user_metadata?: Record<string, unknown> } | null

function paraConta(user: UsuarioMinimo): Conta | null {
  if (!user) return null
  const meta = user.user_metadata ?? {}
  const nome =
    (typeof meta.name === "string" && meta.name.trim()) ||
    (typeof meta.full_name === "string" && meta.full_name.trim()) ||
    user.email ||
    ""
  const inicial = nome.trim().charAt(0).toUpperCase() || "K"
  return { inicial, nome }
}

export function useConta(): Conta | null {
  const [conta, setConta] = React.useState<Conta | null>(null)
  React.useEffect(() => {
    let ativo = true
    let cancelar: (() => void) | undefined
    // Sem cookie de sessão (sb-<projeto>-auth-token) não há conta: nada a baixar.
    let temSessao = false
    try {
      temSessao = /(?:^|;\s*)sb-[^=]+-auth-token/.test(document.cookie)
    } catch {}
    if (!temSessao) return
    import("@/lib/supabase/client")
      .then(({ createClient }) => {
        if (!ativo) return
        const supabase = createClient()
        supabase.auth
          .getUser()
          .then(({ data }: { data: { user: UsuarioMinimo } | null }) => {
            if (ativo) setConta(paraConta(data?.user ?? null))
          })
          .catch(() => {})
        const { data } = supabase.auth.onAuthStateChange((_evento: string, sessao: { user: UsuarioMinimo } | null) => {
          if (ativo) setConta(paraConta(sessao?.user ?? null))
        })
        cancelar = () => data.subscription.unsubscribe()
      })
      // Sem chaves do Supabase: segue como visitante.
      .catch(() => {})
    return () => {
      ativo = false
      cancelar?.()
    }
  }, [])
  return conta
}
