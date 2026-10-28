import type { Metadata } from "next"

import { CartoesArquivo } from "@/components/admin/cartoes-painel"
import { listarConversas } from "../../_lib/conversas"

export const metadata: Metadata = { title: "Arquivo" }

/*
 * "Arquivo" (ADM-01): tudo o que é raro, numa grade de 4 cartões. Telas
 * irmãs ficam em abas atrás da porta (Imagens: capas/personagens/galeria;
 * Perguntas e cadastros). ADM-03: porta → tipo → item → arquivo.
 */
export default async function ArquivoPage() {
  const pendentes = (await listarConversas().catch(() => [])).filter((c) => c.oculta).length
  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="font-serif text-title font-medium md:text-title-lg">Arquivo</h1>
        <p className="mt-2 text-ui">Imagens, banners, perguntas das leitoras e configurações do site. Toque numa área para abrir.</p>
      </div>
      <CartoesArquivo perguntasPendentes={pendentes} />
    </div>
  )
}
