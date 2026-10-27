import { altDaPeca, imagemOg, TAMANHO_OG } from "@/lib/social/render"

/* og:image e og:image:alt de cada personagem (P7, SOC-01). Mesma peça de /og/og/personagens/amara. */

type Params = Promise<{ nome: string }>

export async function generateImageMetadata({ params }: { params: Params }) {
  const { nome } = await params
  return [{ id: "capa", alt: altDaPeca(`personagens/${nome}`), size: TAMANHO_OG, contentType: "image/png" }]
}

export default async function Image({ params }: { params: Params }) {
  const { nome } = await params
  return imagemOg(`personagens/${nome}`)
}
