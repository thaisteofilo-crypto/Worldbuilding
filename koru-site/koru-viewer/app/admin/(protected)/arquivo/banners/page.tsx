import { permanentRedirect } from "next/navigation"

/* Os banners moram na aba Imagens de Site (R6: um só lugar para trocar imagens). */
export default function BannersAntigo() {
  permanentRedirect("/admin/arquivo/imagens")
}
