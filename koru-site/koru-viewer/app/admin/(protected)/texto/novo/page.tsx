import type { Metadata } from "next"
import Link from "next/link"

import { NovoTexto } from "@/components/admin/novo-texto"

export const metadata: Metadata = { title: "Novo texto" }

export default function NovoTextoPage() {
  return (
    <div className="flex flex-col gap-6">
      <Link href="/admin" className="inline-flex h-11 items-center self-start text-ui underline underline-offset-4">
        ← Escrever
      </Link>
      <h1 className="font-serif text-title font-medium">Novo texto</h1>
      <NovoTexto />
    </div>
  )
}
