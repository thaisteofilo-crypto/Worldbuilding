import type { Metadata } from "next"

import { IlustracaoSlot } from "@/components/koru/ilustracao-slot"
import { getGaleria } from "@/components/galeria/dados"
import { Galeria } from "@/components/galeria/galeria"

/*
 * Galeria (P3, MUN-04). Lista no servidor; grade, filtro e lightbox no cliente.
 * Sem contagem de imagens. Vazio: ilustração e 1 frase.
 */

// Lê o Storage a cada pedido: sem isso o build pré-renderiza /galeria e falha
// quando o Supabase não responde (integração da onda 1).
export const dynamic = "force-dynamic"

export const metadata: Metadata = {
  title: "Galeria",
  description: "Cenas do Akwu.",
}

export default async function GaleriaPage() {
  const { imagens, tags } = await getGaleria()
  return (
    <div className="site-container pb-24 pt-10 md:pt-[66px]">
      <header className="mb-8 flex flex-col gap-3 border-b border-ink pb-5 md:mb-10">
        <h1 className="font-display text-caps uppercase md:text-caps-lg">Galeria</h1>
        <p className="font-serif text-obra">Cenas do Akwu.</p>
      </header>
      {imagens.length === 0 ? (
        <div className="flex flex-col items-center gap-6 py-10 text-center">
          <IlustracaoSlot nome="vazio" alt="" className="max-w-[480px]" />
          <p className="font-serif text-obra">Nenhuma cena na galeria ainda.</p>
        </div>
      ) : (
        <Galeria imagens={imagens} tags={tags} />
      )}
    </div>
  )
}
