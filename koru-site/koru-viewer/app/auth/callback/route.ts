import { NextRequest, NextResponse } from "next/server"
import { caminhoSeguro, createRouteClient } from "@/lib/supabase/route"

/**
 * Callback do OAuth (Google) e da confirmação de e-mail do Supabase.
 * Troca o code por uma sessão e volta para `next` (só caminho interno).
 */
export async function GET(req: NextRequest) {
  const { searchParams, origin } = new URL(req.url)
  const code = searchParams.get("code")
  const next = caminhoSeguro(searchParams.get("next"))

  if (code) {
    const response = NextResponse.redirect(`${origin}${next}`)
    const supabase = createRouteClient(req, response)
    const { error } = await supabase.auth.exchangeCodeForSession(code)
    if (!error) return response
  }

  return NextResponse.redirect(`${origin}/entrar?error=callback`)
}
