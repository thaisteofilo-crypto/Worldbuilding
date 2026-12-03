import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"

import { getConversaPublica } from "@/components/perguntas/dados"

/*
 * Uma conversa aprovada, inteira (P3, MUN-05). 404 se não existe ou não foi
 * aprovada. Anônima: sem datas, horários nem nada identificável.
 * Estado de carregando em ./loading.tsx (R6, HEU-11).
 * HIE-01: 3 níveis na 1ª dobra: a pergunta (título), o texto da conversa
 * (text-leitura-lede/text-leitura) e a faixa de interface (rótulos de quem
 * fala e o link de volta, text-ui), sem um 4º tamanho de rótulo em caixa alta.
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

  // HIE-03: a 1ª pergunta é o título visível (onde estou e o que é isto); o resto segue a conversa.
  const [primeira, ...resto] = trocas
  const titulo = primeira.quem === "visitante" ? primeira.paragrafos.join(" ") : "Uma pergunta ao mundo"
  const trocasDoCorpo = primeira.quem === "visitante" ? resto : trocas

  return (
    <div className="site-container pb-24 pt-10 md:pt-16">
      <article className="mx-auto flex max-w-[42rem] flex-col">
        <header className="flex flex-col gap-3 border-b border-ink pb-6">
          <p className="font-sans text-ui font-bold">Pergunta ao mundo</p>
          <h1 className="text-balance font-display text-leitura-secao font-light">{titulo}</h1>
        </header>
        <ol className="flex flex-col">
          {trocasDoCorpo.map((t, i) => (
            <li key={i} className="border-b border-mist-200 py-8">
              <p className="mb-3 font-sans text-ui font-bold">
                {t.quem === "visitante" ? "Outra pergunta" : "O mundo responde"}
              </p>
              <div
                className={
                  t.quem === "visitante"
                    ? "font-serif text-leitura-lede"
                    : "flex flex-col gap-[0.75lh] font-serif text-leitura"
                }
              >
                {t.paragrafos.map((p, j) => (
                  <p key={j}>{p}</p>
                ))}
              </div>
            </li>
          ))}
        </ol>
        {/* PAR-04: a volta à lista já é a porta "Perguntas" do cabeçalho; aqui, a ação seguinte é perguntar. */}
        <Link
          href="/perguntas-ao-mundo#pergunte"
          className="mt-8 inline-flex min-h-11 items-center self-start font-sans text-ui underline underline-offset-4"
        >
          Fazer a sua pergunta
        </Link>
      </article>
    </div>
  )
}
