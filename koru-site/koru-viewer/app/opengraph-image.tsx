import { altDaPeca, imagemOg, TAMANHO_OG } from "@/lib/social/render"

/* og:image e og:image:alt de a página inicial (P7, SOC-01). Mesma peça de /og/og/inicio. */

export const alt = altDaPeca("inicio")
export const size = TAMANHO_OG
export const contentType = "image/png"

export default function Image() {
  return imagemOg("inicio")
}
