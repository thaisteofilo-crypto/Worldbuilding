import type { Metadata } from "next"

import { ABAS_LEITORAS, Abas } from "@/components/admin/abas"

import { ListaConversas } from "@/components/admin/lista-conversas"
import { listarConversas } from "../../../_lib/conversas"
import { Voltar } from "@/components/admin/voltar"

export const metadata: Metadata = { title: "Perguntas ao mundo" }

export default async function ConversasPage() {
  const conversas = await listarConversas()
  return (
    <div className="flex flex-col gap-6">
      <Voltar href="/admin/arquivo">Arquivo</Voltar>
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
