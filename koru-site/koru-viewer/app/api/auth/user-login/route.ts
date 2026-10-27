import { NextRequest, NextResponse } from "next/server"
import { createRouteClient } from "@/lib/supabase/route"

/** Login único (leitora ou autora). O papel de admin vem do banco. */
export async function POST(req: NextRequest) {
  try {
    const body = (await req.json().catch(() => null)) as { email?: unknown; password?: unknown } | null
    const email = typeof body?.email === "string" ? body.email.trim() : ""
    const password = typeof body?.password === "string" ? body.password : ""

    if (!email || !password) {
      return NextResponse.json({ error: "Preencha e-mail e senha." }, { status: 400 })
    }

    const response = NextResponse.json({ ok: true })
    const supabase = createRouteClient(req, response)
    const { error } = await supabase.auth.signInWithPassword({ email, password })

    if (error) {
      return NextResponse.json({ error: "E-mail ou senha não conferem." }, { status: 401 })
    }
    return response
  } catch {
    return NextResponse.json({ error: "O serviço de contas está fora do ar. Tente daqui a pouco." }, { status: 503 })
  }
}
