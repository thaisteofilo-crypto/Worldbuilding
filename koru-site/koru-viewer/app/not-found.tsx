import type { Metadata } from "next"
import Link from "next/link"

import { Button } from "@/components/ui/button"
import { SiteHeader } from "@/components/nav/site-header"
import { SiteFooter } from "@/components/nav/site-footer"
import { EstadoTela } from "@/components/nav/estado-tela"
import { getImagem } from "@/lib/data/images"

/* 404 na identidade (P4, HEU-02): espaço de imagem, 1 frase, 1 ação. */

export const metadata: Metadata = {
  title: "Página não encontrada",
  robots: { index: false },
}

export default async function NotFound() {
  const imagem = await getImagem("slot-nao-encontrado", "home")
  return (
    <div className="flex min-h-svh flex-col">
      <a
        href="#conteudo"
        className="sr-only focus:not-sr-only focus:fixed focus:left-[max(18px,env(safe-area-inset-left))] focus:top-[max(10px,env(safe-area-inset-top))] focus:z-50 focus:inline-flex focus:h-11 focus:items-center focus:rounded-full focus:bg-ink focus:px-4 focus:text-ui focus:font-medium focus:text-paper"
      >
        Pular para o conteúdo
      </a>
      <SiteHeader modo="padrao" />
      <main id="conteudo" tabIndex={-1} className="flex-1">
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
      </main>
      <SiteFooter />
    </div>
  )
}
