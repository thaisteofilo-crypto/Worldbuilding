import { notFound, permanentRedirect } from "next/navigation"

import { ehUso } from "../../../../_lib/imagens"

interface Props {
  params: Promise<{ uso: string }>
}

/* R6: capas e retratos moram em Site → Imagens, em grupos recolhidos; o endereço antigo abre o grupo certo (no topo da página). */
export default async function ImagensAntigo({ params }: Props) {
  const { uso } = await params
  if (!ehUso(uso)) notFound()
  permanentRedirect(uso === "personagem" ? "/admin/arquivo/imagens?abrir=retratos" : uso === "home" ? "/admin/arquivo/imagens" : "/admin/arquivo/imagens?abrir=capas")
}
