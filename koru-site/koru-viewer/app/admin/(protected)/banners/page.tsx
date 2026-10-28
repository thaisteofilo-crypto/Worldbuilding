import { permanentRedirect } from "next/navigation"

/* Banners mudou para dentro de Arquivo → Imagens (ADM-01/ADM-03). */
export default function BannersAntigo() {
  permanentRedirect("/admin/arquivo/banners")
}
