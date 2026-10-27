import "server-only"

import { createServerClient } from "@supabase/ssr"
import type { SupabaseClient } from "@supabase/supabase-js"
import type { NextRequest, NextResponse } from "next/server"
import type { Database } from "./database.types"

/**
 * Cliente da leitora para Route Handlers que precisam escrever os cookies de
 * sessão numa resposta específica (login, cadastro, sair, OAuth).
 */
export function createRouteClient(req: NextRequest, res: NextResponse): SupabaseClient<Database> {
  return createServerClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return req.cookies.getAll()
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value, options }) => res.cookies.set(name, value, options))
          res.headers.set("Cache-Control", "private, no-store")
        },
      },
    }
  )
}

/** Só caminhos internos: evita redirecionamento aberto em ?next=. */
export function caminhoSeguro(next: string | null | undefined, padrao = "/"): string {
  if (!next || !next.startsWith("/") || next.startsWith("//") || next.startsWith("/\\")) return padrao
  return next
}
