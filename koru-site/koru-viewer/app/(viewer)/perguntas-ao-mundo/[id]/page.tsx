import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"

import { getConversaPublica } from "@/components/perguntas/dados"

/*
 * Uma conversa aprovada, inteira (P3, MUN-05). 404 se não existe ou não foi
 * aprovada. Anônima: sem datas, horários nem nada identificável.
 */

export const metadata: Metadata = {
  title: "Uma pergunta ao mundo",
}

interface Props {
  params: Promise<{ id: string }>
}

export default async function ConversaPage({ params }: Props) {
  const { id } = await params
  const trocas = await getConversaPublica(id)
  if (!trocas || trocas.length === 0) notFound()

  return (
    <div className="site-container pb-24 pt-10 md:pt-[66px]">
      <article className="mx-auto flex max-w-[760px] flex-col">
        <h1 className="sr-only">Uma pergunta ao mundo</h1>
        <ol className="flex flex-col">
          {trocas.map((t, i) => (
            <li key={i} className="border-b border-mist-200 py-6 first:pt-0">
              <p className="mb-2 font-sans text-ui font-bold uppercase tracking-[0.14em]">
                {t.quem === "visitante" ? "Pergunta" : "O mundo"}
              </p>
              <div className={t.quem === "visitante" ? "font-serif text-obra font-medium" : "flex flex-col gap-3 font-serif text-read"}>
                {t.paragrafos.map((p, j) => (
                  <p key={j}>{p}</p>
                ))}
              </div>
            </li>
          ))}
        </ol>
        <Link
          href="/perguntas-ao-mundo"
          className="mt-8 inline-flex min-h-11 items-center self-start text-ui underline underline-offset-4"
        >
          Todas as perguntas
        </Link>
      </article>
    </div>
  )
}
