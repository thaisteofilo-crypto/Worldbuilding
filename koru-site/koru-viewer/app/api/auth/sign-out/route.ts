import { NextRequest, NextResponse } from "next/server"
import { createRouteClient } from "@/lib/supabase/route"

/** Sai da conta (leitora ou autora: um login só). */
export async function POST(req: NextRequest) {
  try {
    const response = NextResponse.json({ ok: true })
    const supabase = createRouteClient(req, response)
    await supabase.auth.signOut()
    return response
  } catch {
    return NextResponse.json({ ok: true })
  }
}
