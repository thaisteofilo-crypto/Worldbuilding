import { permanentRedirect } from "next/navigation"

/* Banners mudou para dentro de Arquivo (ADM-01, IDV-06). */
export default function BannersAntigo() {
  permanentRedirect("/admin/arquivo#banners")
}
