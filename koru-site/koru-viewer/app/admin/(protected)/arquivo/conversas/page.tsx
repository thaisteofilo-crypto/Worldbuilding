import type { Metadata } from "next"

import { ArrowSquareOutIcon } from "@phosphor-icons/react/dist/ssr"

import { Abas } from "@/components/admin/abas"
import { ListaConversas } from "@/components/admin/lista-conversas"
import { Button } from "@/components/ui/button"
import { TodasPerguntas } from "@/components/admin/todas-perguntas"
import { listarConversas, listarPerguntas } from "../../../_lib/conversas"

export const metadata: Metadata = { title: "Perguntas · Site" }

/*
 * Site → Perguntas ao mundo (R6: HIE-03, HEU-11). O contador das que
 * esperam fica na própria aba; aqui, uma frase do que fazer e a lista.
 */
export default async function ConversasPage({ searchParams }: { searchParams: Promise<{ ver?: string }> }) {
  const { ver } = await searchParams
  const abas = [
    { href: "/admin/arquivo/conversas", titulo: "Para aprovar" },
    { href: "/admin/arquivo/conversas?ver=todas", titulo: "Todas as perguntas" },
  ]
  if (ver === "todas") {
    const lista = await listarPerguntas()
    return (
      <section aria-labelledby="perguntas-titulo" className="flex flex-col gap-6">
        <h2 id="perguntas-titulo" className="font-serif text-obra font-bold">
          Perguntas ao mundo
        </h2>
        <Abas itens={abas} atual="/admin/arquivo/conversas?ver=todas" rotulo="Visões das perguntas" />
        <TodasPerguntas {...lista} />
      </section>
    )
  }
  const conversas = await listarConversas()
  const esperando = conversas.filter((c) => c.oculta).length
  return (
    <section aria-labelledby="perguntas-titulo" className="flex flex-col gap-6">
      <div className="flex flex-col gap-1">
        <h2 id="perguntas-titulo" className="font-serif text-obra font-bold">
          Perguntas ao mundo
        </h2>
        <p className="max-w-[56ch] text-ui">
          {esperando > 0
            ? `${esperando === 1 ? "1 pergunta espera" : `${esperando} perguntas esperam`} sua aprovação. Toda pergunta chega oculta; aprove as que podem aparecer no site.`
            : "Toda pergunta chega oculta; aprove as que podem aparecer no site. Nenhuma espera agora."}
        </p>
      </div>
      <Abas itens={abas} atual="/admin/arquivo/conversas" rotulo="Visões das perguntas" />
      {conversas.length ? (
        <ListaConversas conversas={conversas} />
      ) : (
        // HEU-11: vazio com a próxima ação (a única primária da tela): ver onde as leitoras perguntam.
        <div className="flex flex-col items-start gap-4">
          <p className="max-w-[56ch] text-ui">Nenhuma pergunta chegou ainda. Quando a primeira chegar, ela aparece aqui para você aprovar.</p>
          <Button asChild>
            <a href="/perguntas-ao-mundo" target="_blank" rel="noopener">
              <ArrowSquareOutIcon aria-hidden="true" />
              Ver a página de perguntas
            </a>
          </Button>
        </div>
      )}
    </section>
  )
}
