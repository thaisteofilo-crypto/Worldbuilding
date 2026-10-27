import { NextRequest, NextResponse } from "next/server"
import { isAdmin } from "@/lib/auth/require-admin"
import { segredoDeRevalidacaoConfere } from "@/lib/auth/revalidacao"
import { revalidarObras } from "@/lib/revalidate"

/*
 * POST /api/revalidate { slugs: ["contos/amara", ...] }
 * Chamado pelo pg_cron quando um texto agendado entra no ar (segredo no
 * Vault) ou pela autora logada. Invalida catálogo, páginas e home.
 */

const SLUG = /^(livro|contos|biblia)\/[a-z0-9-]+$/

export async function POST(req: NextRequest) {
  const autorizado = segredoDeRevalidacaoConfere(req.headers.get("authorization")) || (await isAdmin())
  if (!autorizado) return NextResponse.json({ error: "Acesso negado." }, { status: 401 })

  const body = (await req.json().catch(() => null)) as { slugs?: unknown } | null
  const slugs = Array.isArray(body?.slugs)
    ? body.slugs.filter((s): s is string => typeof s === "string" && SLUG.test(s)).slice(0, 100)
    : []

  revalidarObras(slugs)
  return NextResponse.json({ ok: true, revalidados: slugs.length })
}
