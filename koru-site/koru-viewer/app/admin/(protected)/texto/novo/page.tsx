import type { Metadata } from "next"

import { NovoTexto } from "@/components/admin/novo-texto"
import { Voltar } from "@/components/admin/voltar"

export const metadata: Metadata = { title: "Novo texto" }

export default function NovoTextoPage() {
  return (
    <div className="flex flex-col gap-6">
      <Voltar href="/admin">Início</Voltar>
      <h1 className="font-serif text-title font-medium">Novo texto</h1>
      <NovoTexto />
    </div>
  )
}
