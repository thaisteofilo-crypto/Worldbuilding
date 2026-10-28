import type { Metadata } from "next"
import Link from "next/link"

import { Configuracoes } from "@/components/admin/configuracoes"
import { iaLigada } from "@/lib/ia/chave"

export const metadata: Metadata = { title: "Configurações" }

export default function ConfiguracoesPage() {
  return (
    <div className="flex flex-col gap-6">
      <Link href="/admin/arquivo" className="inline-flex h-11 items-center self-start text-ui underline underline-offset-4">
        ← Arquivo
      </Link>
      <h1 className="font-serif text-title font-medium md:text-title-lg">Configurações</h1>
      <Configuracoes ligada={iaLigada()} podeTrocar={process.env.NODE_ENV !== "production"} />
    </div>
  )
}
