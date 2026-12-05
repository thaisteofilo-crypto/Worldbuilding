"use server"

import { cookies } from "next/headers"
import { redirect } from "next/navigation"

import { COOKIE_ACESSO, destinoSeguro, hashDaSenha, senhaDoSite } from "@/lib/acesso"

export async function entrarNoSite(_: string | null, form: FormData): Promise<string | null> {
  const senha = senhaDoSite()
  const destino = destinoSeguro(String(form.get("next") ?? "/"))
  if (!senha) redirect(destino)
  const tentativa = String(form.get("senha") ?? "")
  if (tentativa !== senha) return "Senha incorreta."
  ;(await cookies()).set(COOKIE_ACESSO, await hashDaSenha(senha), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 30,
  })
  redirect(destino)
}
