import type { Metadata } from "next"

import { LinhaIndice } from "@/components/admin/linha-indice"

export const metadata: Metadata = { title: "Arquivo" }

/*
 * "Arquivo" (ADM-01): tudo o que é raro, num índice de 4 portas. Telas irmãs
 * ficam em abas atrás da porta (Imagens: capas/personagens/home/galeria/banners;
 * Leitoras: perguntas/cadastros). ADM-03: porta → aba → item → arquivo.
 */
export default function ArquivoPage() {
  return (
    <div className="flex flex-col gap-10">
      <h1 className="font-serif text-title font-medium md:text-title-lg">Arquivo</h1>
      <ul>
        <LinhaIndice href="/admin/arquivo/imagens" titulo="Imagens" legenda="Capas, personagens, banners da home e galeria" />
        <LinhaIndice href="/admin/arquivo/home" titulo="Textos da home" legenda="Frase de abertura e chamadas" />
        <LinhaIndice href="/admin/arquivo/conversas" titulo="Perguntas e cadastros" legenda="Aprovar perguntas ao mundo e ver quem criou conta" />
        <LinhaIndice href="/admin/arquivo/configuracoes" titulo="Configurações" legenda="Conexão da IA das perguntas" />
      </ul>
    </div>
  )
}
