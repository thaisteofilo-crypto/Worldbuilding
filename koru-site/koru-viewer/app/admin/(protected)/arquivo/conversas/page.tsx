import type { Metadata } from "next"
import Link from "next/link"

import { ABAS_LEITORAS, Abas } from "@/components/admin/abas"

import { ListaConversas } from "@/components/admin/lista-conversas"
import { listarConversas } from "../../../_lib/conversas"

export const metadata: Metadata = { title: "Perguntas ao mundo" }

export default async function ConversasPage() {
  const conversas = await listarConversas()
  return (
    <div className="flex flex-col gap-6">
      <Link href="/admin/arquivo" className="inline-flex h-11 items-center self-start text-ui underline underline-offset-4">
        ← Arquivo
      </Link>
      <Abas rotulo="Perguntas e cadastros" itens={ABAS_LEITORAS} atual="/admin/arquivo/conversas" />
      <div>
        <h1 className="font-serif text-title font-medium md:text-title-lg">Perguntas ao mundo</h1>
        <p className="mt-2 text-ui">Toda pergunta chega oculta. Aprove as que podem aparecer no site.</p>
      </div>
      {conversas.length ? (
        <ListaConversas conversas={conversas} />
      ) : (
        <p className="font-serif text-obra">Nenhuma pergunta chegou ainda.</p>
      )}
    </div>
  )
}
