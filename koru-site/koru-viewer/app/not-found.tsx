import type { Metadata } from "next"
import Link from "next/link"

import { Button } from "@/components/ui/button"
import { SiteHeader } from "@/components/nav/site-header"
import { SiteFooter } from "@/components/nav/site-footer"
import { EstadoTela } from "@/components/nav/estado-tela"

/* 404 na identidade (P4, HEU-02): ilustração, 1 frase, 1 ação. */

export const metadata: Metadata = {
  title: "Página não encontrada",
  robots: { index: false },
}

export default function NotFound() {
  return (
    <div className="flex min-h-svh flex-col">
      <SiteHeader modo="padrao" />
      <main id="conteudo" tabIndex={-1} className="flex-1">
        <EstadoTela
          ilustracao="nao-encontrado"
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
