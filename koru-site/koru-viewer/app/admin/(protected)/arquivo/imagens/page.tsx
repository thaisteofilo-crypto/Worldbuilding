import type { Metadata } from "next"

import { CapasERetratos } from "@/components/admin/capas-e-retratos"
import { SecaoBanners } from "@/components/admin/secao-banners"
import { itensDe } from "../../../_lib/imagens"

export const metadata: Metadata = { title: "Imagens · Site" }

interface Props {
  searchParams: Promise<{ abrir?: string }>
}

/*
 * Site → Imagens (R6: A4, PAR-03, HIE-01..03): o único lugar para trocar
 * imagens, numa tela só, aberta no topo (título "Site" e a aba marcada).
 * As imagens que a leitora vê, agrupadas por onde aparecem (página inicial
 * primeiro), 1 botão por imagem; depois as capas dos textos e os retratos
 * das personagens, recolhidos. ?abrir=capas|retratos (vindo dos endereços
 * antigos) já abre o grupo, sem pular para o meio da página.
 */
export default async function SiteImagensPage({ searchParams }: Props) {
  const [{ abrir }, banners, capas, retratos] = await Promise.all([
    searchParams,
    itensDe("home").catch(() => []),
    itensDe("capa").catch(() => []),
    itensDe("personagem").catch(() => []),
  ])
  const grupo = abrir === "capas" || abrir === "retratos" ? abrir : undefined
  return <SecaoBanners todos={banners} capasERetratos={<CapasERetratos capas={capas} retratos={retratos} abrir={grupo} />} />
}
