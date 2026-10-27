import type { Metadata } from "next"

import { LinhaIndice } from "@/components/admin/linha-indice"
import { SectionHeader } from "@/components/koru/section-header"

export const metadata: Metadata = { title: "Arquivo" }

/*
 * "Arquivo" (ADM-01): tudo o que é raro, num índice só. As imagens ficam a
 * 1 toque daqui por tipo (ADM-03: porta → tipo → item → arquivo).
 */
export default function ArquivoPage() {
  return (
    <div className="flex flex-col gap-10">
      <h1 className="font-serif text-title font-medium md:text-title-lg">Arquivo</h1>

      <section aria-labelledby="arq-imagens">
        <SectionHeader titulo="Imagens" id="arq-imagens" />
        <ul>
          <LinhaIndice href="/admin/arquivo/imagens/capa" titulo="Capas dos textos" legenda="Livro, contos e bíblia" />
          <LinhaIndice href="/admin/arquivo/imagens/personagem" titulo="Personagens" legenda="Retrato de cada ficha" />
          <LinhaIndice href="/admin/arquivo/imagens/home" titulo="Home do site" legenda="Cartões da página inicial" />
          <LinhaIndice href="/admin/arquivo/imagens/galeria" titulo="Galeria" legenda="Cenas do mundo" />
        </ul>
      </section>

      <section aria-labelledby="arq-site">
        <SectionHeader titulo="Site" id="arq-site" />
        <ul>
          <LinhaIndice href="/admin/arquivo/home" titulo="Textos da home" legenda="Frase de abertura e chamadas" />
          <LinhaIndice href="/admin/arquivo/conversas" titulo="Perguntas ao mundo" legenda="Aprovar ou ocultar conversas" />
          <LinhaIndice href="/admin/arquivo/cadastros" titulo="Cadastros" legenda="Quem criou conta no site" />
          <LinhaIndice href="/admin/arquivo/configuracoes" titulo="Configurações" legenda="Chave da IA das perguntas" />
        </ul>
      </section>
    </div>
  )
}
