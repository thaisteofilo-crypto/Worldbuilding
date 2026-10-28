import type { Metadata } from "next"
import Link from "next/link"

import { Button } from "@/components/ui/button"
import { EstadoTela } from "@/components/nav/estado-tela"
import { getImagem } from "@/lib/data/images"

/*
 * 404 de dentro do leitor (notFound() nas rotas de (viewer)). O layout do
 * viewer já dá o link de pular, o cabeçalho, o <main id="conteudo"> e o
 * rodapé: aqui só entra o conteúdo, sem landmark duplicado (A11Y-06).
 * O app/not-found.tsx continua servindo as URLs que não casam com rota.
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
      acao={
        <Button asChild className="w-full md:w-auto">
          <Link href="/">Voltar ao início</Link>
        </Button>
      }
    />
  )
}
