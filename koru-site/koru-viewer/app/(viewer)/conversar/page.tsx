import type { Metadata } from "next"

import { PaginaConversa } from "@/components/conversa/pagina-conversa"

/*
 * /conversar (dez/26): página própria de conversa com Korú (antes era um
 * 308 para /perguntas-ao-mundo, que continua sendo a página pública das
 * perguntas aprovadas pela autora). O campo da hero da home envia para cá
 * com ?pergunta=…, e a página abre já enviando a pergunta.
 * Server Component: só lê o parâmetro e monta o componente cliente.
 */

export const metadata: Metadata = {
  title: "Conversar",
  description: "Converse com Korú. As respostas vêm da Bíblia do Mundo.",
}

interface Props {
  searchParams: Promise<{ pergunta?: string | string[] }>
}

export default async function ConversarPage({ searchParams }: Props) {
  const { pergunta } = await searchParams
  const inicial = (Array.isArray(pergunta) ? pergunta[0] : pergunta)?.slice(0, 500)
  return <PaginaConversa perguntaInicial={inicial} />
}
