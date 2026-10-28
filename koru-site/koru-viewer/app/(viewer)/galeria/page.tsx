import type { Metadata } from "next"

import Link from "next/link"
import { EstadoVazio } from "@/components/ui/estado-vazio"
import { Button } from "@/components/ui/button"
import { getImagem } from "@/lib/data/images"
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
  openGraph: {
    title: "Galeria · Korú",
    description: "Cenas do Akwu.",
    // mesma peça de /og/og/mundo, com alt próprio da galeria (SOC-01)
    images: [
      {
        url: "/og/og/mundo",
        width: 1200,
        height: 630,
        alt: "Korú, galeria: cenas do Akwu. Ao lado, grafismo Doppler “funil de ondas” em listras rosa sobre preto.",
      },
    ],
  },
}

export default async function GaleriaPage() {
  const { imagens, tags } = await getGaleria()
  return (
    <div className="site-container pb-24 pt-10 md:pt-[66px]">
      <header className="mb-8 flex flex-col gap-3 border-b border-ink pb-5 md:mb-10">
        <h1 className="font-serif text-caps font-medium uppercase tracking-[0.011em] md:text-caps-lg">Galeria</h1>
        <p className="font-serif text-obra">Cenas do Akwu.</p>
      </header>
      {imagens.length === 0 ? (
        <EstadoVazio
          frase="Nenhuma cena na galeria ainda."
          imagem={await getImagem("slot-vazio", "home")}
          acao={
            <Button asChild variant="secundaria" className="w-full md:w-auto">
              <Link href="/mundo">Ir ao Mundo</Link>
            </Button>
          }
        />
      ) : (
        <Galeria imagens={imagens} tags={tags} />
      )}
    </div>
  )
}
