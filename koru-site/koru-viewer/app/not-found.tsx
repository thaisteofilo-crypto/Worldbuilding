import type { Metadata } from "next"

import { BotaoLink } from "@/components/ui/botao-link"
import { SiteHeader } from "@/components/nav/site-header"
import { SiteFooter } from "@/components/nav/site-footer"
import { EstadoTela } from "@/components/nav/estado-tela"
import { getImagem } from "@/lib/data/images"
import { lerPortasEditoriais } from "@/components/nav/portas-servidor"

/* 404 na identidade (P4, HEU-02): espaço de imagem, 1 frase, 1 ação.
 * PAR-04/FLX-01: a ação leva à Bíblia (a porta de entrada); o início já é a
 * marca do cabeçalho. Cabeçalho compacto (menu, marca, conta): sem a porta
 * "Bíblia" no topo repetindo a ação da tela. */

export const metadata: Metadata = {
  title: "Página não encontrada",
  robots: { index: false },
}

export default async function NotFound() {
  const [imagem, portas] = await Promise.all([getImagem("slot-nao-encontrado", "home"), lerPortasEditoriais()])
  return (
    <div className="flex min-h-svh flex-col">
      <a
        href="#conteudo"
        className="sr-only focus:not-sr-only focus:fixed focus:left-[max(18px,env(safe-area-inset-left))] focus:top-[max(10px,env(safe-area-inset-top))] focus:z-50 focus:inline-flex focus:h-11 focus:items-center focus:rounded-full focus:bg-ink focus:px-4 focus:text-ui focus:font-medium focus:text-paper"
      >
        Pular para o conteúdo
      </a>
      <SiteHeader modo="compacto" portas={portas} />
      <main id="conteudo" tabIndex={-1} className="flex-1">
        <EstadoTela
          ilustracao="nao-encontrado"
          imagem={imagem}
          frase="Este caminho não existe no Korú."
          apoio="O endereço pode ter mudado. A Bíblia do Mundo é a porta de entrada do Korú."
          acao={
            <BotaoLink href="/mundo" className="w-full md:w-auto">
              Começar pela Bíblia
            </BotaoLink>
          }
        />
      </main>
      <SiteFooter />
    </div>
  )
}
