import type { Metadata } from "next"

import { CartoesArquivo } from "@/components/admin/cartoes-painel"
import { SecaoBanners } from "@/components/admin/secao-banners"
import { listarConversas } from "../../_lib/conversas"
import { itensDe } from "../../_lib/imagens"

export const metadata: Metadata = { title: "Arquivo" }

/*
 * "Arquivo" (ADM-01): tudo o que é raro, numa grade de 3 cartões. Telas
 * irmãs ficam em abas atrás da porta (Imagens: capas/personagens;
 * Perguntas e cadastros). ADM-03: porta → tipo → item → arquivo.
 * Os Banners ficam abertos aqui mesmo (IDV-06): Arquivo → Trocar → arquivo.
 */
export default async function ArquivoPage() {
  const [conversas, banners] = await Promise.all([
    listarConversas().catch(() => []),
    itensDe("home"),
  ])
  const pendentes = conversas.filter((c) => c.oculta).length
  return (
    <div className="flex flex-col gap-12">
      <div className="flex flex-col gap-6">
        <div>
          <h1 className="font-serif text-title font-medium md:text-title-lg">
            Arquivo
          </h1>
          <p className="mt-2 text-ui">
            Imagens, perguntas das leitoras e configurações do site. Os banners
            estão logo abaixo.
          </p>
        </div>
        <CartoesArquivo perguntasPendentes={pendentes} />
      </div>
      <SecaoBanners todos={banners} />
    </div>
  )
}
