import { altDaPeca, imagemOg, TAMANHO_OG } from "@/lib/social/render"

/* og:image e og:image:alt de cada capítulo do livro (P7, SOC-01). Mesma peça de /og/og/livro/01. */

type Params = Promise<{ capitulo: string }>

export async function generateImageMetadata({ params }: { params: Params }) {
  const { capitulo } = await params
  return [{ id: "capa", alt: altDaPeca(`livro/${capitulo}`), size: TAMANHO_OG, contentType: "image/png" }]
}

export default async function Image({ params }: { params: Params }) {
  const { capitulo } = await params
  return imagemOg(`livro/${capitulo}`)
}
