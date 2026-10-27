import { NextRequest, NextResponse } from "next/server"
import { createRouteClient } from "@/lib/supabase/route"

/**
 * Cadastro opcional de leitora. Usa o fluxo normal do Supabase (com a
 * confirmação de e-mail que o projeto exigir), sem service role. Criar conta
 * nunca dá poder de escrita: o papel nasce "leitora" (SEG-02).
 * `analyticsOptOut` grava o "não medir minha leitura" já no cadastro (ANL-02).
 */
export async function POST(req: NextRequest) {
  try {
    const body = (await req.json().catch(() => null)) as {
      email?: unknown
      password?: unknown
      name?: unknown
      analyticsOptOut?: unknown
    } | null

    const email = typeof body?.email === "string" ? body.email.trim() : ""
    const password = typeof body?.password === "string" ? body.password : ""
    const nome = typeof body?.name === "string" ? body.name.trim().slice(0, 120) : ""

    if (!email || !password) {
      return NextResponse.json({ error: "Preencha e-mail e senha." }, { status: 400 })
    }
    if (password.length < 8) {
      return NextResponse.json({ error: "A senha precisa de pelo menos 8 caracteres." }, { status: 400 })
    }

    const { origin } = new URL(req.url)
    const response = NextResponse.json({ ok: true })
    const supabase = createRouteClient(req, response)

    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        emailRedirectTo: `${origin}/auth/callback`,
        data: { name: nome, analytics_opt_out: body?.analyticsOptOut === true },
      },
    })

    if (error) {
      const jaExiste = /already|registered|exists/i.test(error.message)
      return NextResponse.json(
        { error: jaExiste ? "Este e-mail já tem conta. Entre com ele." : "Não deu para criar a conta agora. Tente de novo." },
        { status: 400 }
      )
    }

    // Sem sessão = o projeto pede confirmação por e-mail.
    if (!data.session) {
      return NextResponse.json({ ok: true, confirmarEmail: true })
    }
    return response
  } catch {
    return NextResponse.json({ error: "O serviço de contas está fora do ar. Tente daqui a pouco." }, { status: 503 })
  }
}
