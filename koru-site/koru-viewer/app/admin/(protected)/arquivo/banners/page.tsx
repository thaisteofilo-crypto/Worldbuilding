import { permanentRedirect } from "next/navigation"

/* Banners agora mora na própria tela de Arquivo (IDV-06: troca em 3 toques). */
export default function BannersPage() {
  permanentRedirect("/admin/arquivo#banners")
}
