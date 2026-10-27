import { altDaPeca, imagemOg, TAMANHO_OG } from "@/lib/social/render"

/* og:image e og:image:alt de cada parte da bíblia (P7, SOC-01). Mesma peça de /og/og/biblia/parte-01. */

type Params = Promise<{ parte: string }>

export async function generateImageMetadata({ params }: { params: Params }) {
  const { parte } = await params
  return [{ id: "capa", alt: altDaPeca(`biblia/${parte}`), size: TAMANHO_OG, contentType: "image/png" }]
}

export default async function Image({ params }: { params: Params }) {
  const { parte } = await params
  return imagemOg(`biblia/${parte}`)
}
