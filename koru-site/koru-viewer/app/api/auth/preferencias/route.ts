import { NextRequest, NextResponse } from "next/server"
import { isOffline } from "@/lib/offline"
import { createRouteClient } from "@/lib/supabase/route"

/*
 * "Não medir minha leitura" (ANL-02). A leitora logada grava no próprio
 * perfil (RLS: só a própria linha, só as colunas liberadas). Sem conta, o
 * opt-out vive no aparelho (lib/analytics/track.ts → definirOptOut).
 */

export async function GET(req: NextRequest) {
  if (isOffline()) return NextResponse.json({ logada: false, analyticsOptOut: false })
  const response = NextResponse.json({})
  const supabase = createRouteClient(req, response)
  const { data } = await supabase.auth.getClaims()
  const sub = data?.claims?.sub
  if (typeof sub !== "string") return NextResponse.json({ logada: false, analyticsOptOut: false })
  const { data: perfil } = await supabase.from("profiles").select("analytics_opt_out").eq("id", sub).maybeSingle()
  return NextResponse.json(
    { logada: true, analyticsOptOut: perfil?.analytics_opt_out ?? false },
    { headers: { "Cache-Control": "private, no-store" } }
  )
}

export async function PATCH(req: NextRequest) {
  const body = (await req.json().catch(() => null)) as { analyticsOptOut?: unknown } | null
  if (typeof body?.analyticsOptOut !== "boolean") {
    return NextResponse.json({ error: "Escolha medir ou não medir." }, { status: 400 })
  }
  if (isOffline()) return NextResponse.json({ ok: true, analyticsOptOut: body.analyticsOptOut })

  const response = NextResponse.json({ ok: true, analyticsOptOut: body.analyticsOptOut })
  const supabase = createRouteClient(req, response)
  const { data } = await supabase.auth.getClaims()
  const sub = data?.claims?.sub
  if (typeof sub !== "string") {
    return NextResponse.json({ error: "Entre na sua conta para guardar esta escolha." }, { status: 401 })
  }
  const { error } = await supabase
    .from("profiles")
    .update({ analytics_opt_out: body.analyticsOptOut })
    .eq("id", sub)
  if (error) {
    return NextResponse.json({ error: "Não deu para guardar agora. Tente de novo." }, { status: 503 })
  }
  return response
}
