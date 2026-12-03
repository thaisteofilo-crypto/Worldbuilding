import type { Metadata } from "next"

import { BotaoBuscar } from "@/components/busca/botao-buscar"
import { EstadoTela } from "@/components/nav/estado-tela"
import { getImagem } from "@/lib/data/images"

/*
 * 404 de dentro do leitor (notFound() nas rotas de (viewer)). O layout do
 * viewer já dá o link de pular, o cabeçalho, o <main id="conteudo"> e o
 * rodapé: aqui só entra o conteúdo, sem landmark duplicado (A11Y-06).
 * O app/not-found.tsx continua servindo as URLs que não casam com rota.
 * PAR-04: aqui o cabeçalho pode estar completo (ex.: /personagens/x), com a
 * marca (início) e a porta "Bíblia" à vista; a ação é a busca, que nenhum
 * outro elemento da tela repete.
 */

export const metadata: Metadata = {
  title: "Página não encontrada",
  robots: { index: false },
}

export default async function NotFoundViewer() {
  const imagem = await getImagem("slot-nao-encontrado", "home")
  return (
    <EstadoTela
      ilustracao="nao-encontrado"
      imagem={imagem}
      frase="Este caminho não existe no Korú."
      apoio="O endereço pode ter mudado. Busque pelo nome do texto, da personagem ou de um lugar."
      acao={<BotaoBuscar className="w-full md:w-auto" />}
    />
  )
}
