import { altDaPeca, imagemOg, TAMANHO_OG } from "@/lib/social/render"

/* og:image e og:image:alt de cada conto (P7, SOC-01). Mesma peça de /og/og/contos/amara. */

type Params = Promise<{ personagem: string }>

export async function generateImageMetadata({ params }: { params: Params }) {
  const { personagem } = await params
  return [{ id: "capa", alt: altDaPeca(`contos/${personagem}`), size: TAMANHO_OG, contentType: "image/png" }]
}

export default async function Image({ params }: { params: Params }) {
  const { personagem } = await params
  return imagemOg(`contos/${personagem}`)
}
