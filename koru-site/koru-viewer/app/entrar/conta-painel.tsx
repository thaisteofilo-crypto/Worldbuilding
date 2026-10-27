"use client"

/*
 * /entrar com sessão (P4): quem entrou e 1 ação, sair.
 * O controle de medição vem logo abaixo (AvisoMedicao, na página).
 */

import * as React from "react"

import { Button } from "@/components/ui/button"

export function ContaPainel({ email }: { email: string }) {
  const [erro, setErro] = React.useState<string | null>(null)

  async function sair() {
    setErro(null)
    try {
      const r = await fetch("/api/auth/sign-out", { method: "POST" })
      if (!r.ok) throw new Error(String(r.status))
      window.location.assign("/")
    } catch {
      setErro("Não deu para sair agora. Tente de novo.")
    }
  }

  return (
    <div className="mt-6 flex flex-col items-center gap-6 text-center">
      <p className="text-ui">
        Você entrou como <strong className="break-all">{email}</strong>.
      </p>
      <Button variant="secundaria" className="w-full" onClick={sair}>
        Sair
      </Button>
      {erro && (
        <p role="alert" className="text-ui font-medium">
          {erro}
        </p>
      )}
    </div>
  )
}
