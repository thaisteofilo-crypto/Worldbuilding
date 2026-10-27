import { altDaPeca, imagemOg, TAMANHO_OG } from "@/lib/social/render"

/* og:image e og:image:alt de Mundo (P7, SOC-01). Mesma peça de /og/og/mundo. */

export const alt = altDaPeca("mundo")
export const size = TAMANHO_OG
export const contentType = "image/png"

export default function Image() {
  return imagemOg("mundo")
}
