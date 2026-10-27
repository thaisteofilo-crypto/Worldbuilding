"use client"

/*
 * Estado da conta para o cabeçalho e o menu (P4): a inicial de quem entrou,
 * ou null. Lê a sessão do Supabase no navegador e acompanha entrar/sair.
 * Sem sessão (ou no modo offline) devolve null e o cabeçalho mostra "Entrar".
 */

import * as React from "react"

import { createClient } from "@/lib/supabase/client"

export interface Conta {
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
    try {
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
    } catch {
      // Sem chaves do Supabase: segue como visitante.
    }
    return () => {
      ativo = false
      cancelar?.()
    }
  }, [])
  return conta
}
