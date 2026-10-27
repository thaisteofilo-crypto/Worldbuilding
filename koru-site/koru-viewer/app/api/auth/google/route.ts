import { NextRequest, NextResponse } from "next/server"
import { caminhoSeguro, createRouteClient } from "@/lib/supabase/route"

export async function GET(req: NextRequest) {
  try {
    const { origin } = new URL(req.url)
    const next = caminhoSeguro(req.nextUrl.searchParams.get("next"))

    // Response temporária só para capturar os cookies do PKCE.
    const temporaria = new NextResponse()
    const supabase = createRouteClient(req, temporaria)

    const { data, error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: `${origin}/auth/callback?next=${encodeURIComponent(next)}`,
      },
    })

    if (error || !data.url) {
      return NextResponse.redirect(new URL("/entrar?error=oauth", req.url))
    }

    const redirect = NextResponse.redirect(data.url)
    temporaria.cookies.getAll().forEach(({ name, value, ...opts }) => {
      redirect.cookies.set(name, value, opts)
    })
    redirect.headers.set("Cache-Control", "private, no-store")
    return redirect
  } catch {
    return NextResponse.redirect(new URL("/entrar?error=oauth", req.url))
  }
}
