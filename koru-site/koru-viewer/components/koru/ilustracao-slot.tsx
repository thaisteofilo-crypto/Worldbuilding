import "server-only"

import { getImagem } from "@/lib/data/images"

import { Ilustracao, type NomeIlustracao } from "./ilustracao"

/*
 * Espaço de imagem no servidor (IDV-06): busca a imagem do slot
 * (bucket banners, chave `slot-<nome>`, trocada em Arquivo · Home do site)
 * e mostra o placeholder neutro quando não há imagem ou banco.
 */
export async function IlustracaoSlot(props: {
  nome: NomeIlustracao
  alt: string
  proporcao?: number
  prioridade?: boolean
  espaco?: string
  className?: string
}) {
  const imagem = await getImagem(`slot-${props.nome}`, "home")
  return <Ilustracao {...props} imagem={imagem} />
}
