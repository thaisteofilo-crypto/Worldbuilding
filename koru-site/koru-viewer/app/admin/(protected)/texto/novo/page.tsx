import type { Metadata } from "next"

import { NovoTexto } from "@/components/admin/novo-texto"

export const metadata: Metadata = { title: "Novo texto" }

/*
 * Texto novo (R6: ADM-11, PAR-04). Voltar ao painel é o item "Escrever"
 * do menu, sempre à vista: sem um segundo "Voltar" para o mesmo lugar.
 */
export default function NovoTextoPage() {
  return (
    <div className="flex flex-col gap-8 md:gap-12">
      <div className="flex flex-col gap-2">
        <h1 className="font-display text-title font-light md:text-title-lg">Novo texto</h1>
        <p className="max-w-[56ch] text-ui">Dê um título, escolha o tipo e comece a escrever logo abaixo. Ele nasce como rascunho; ninguém vê até você publicar.</p>
      </div>
      <NovoTexto />
    </div>
  )
}
