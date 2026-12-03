import type { Meta, StoryObj } from "@storybook/nextjs-vite"

import { Banners, DescricoesDosBanners, type BannerItem } from "@/components/admin/banners"
import { comToaster, imagemExemplo } from "./_amostras"

/*
 * R6 (PAR-03): 1 controle por imagem, a pílula "Trocar imagem" ou "Enviar
 * imagem"; miniatura grande (largura toda no celular, 320px ao lado no
 * computador). Descrições e "Voltar à capa gerada" ficam juntas em
 * DescricoesDosBanners (story abaixo). Trocar chama /api/admin/imagens: no
 * Storybook o aviso mostra o erro (em português, nunca "Failed to fetch").
 */
const ITENS: BannerItem[] = [
  {
    chave: "slot-inicio",
    titulo: "Topo da página inicial",
    onde: "A imagem grande no topo da página inicial.",
    url: imagemExemplo("#e7c873", "#3d3a52"),
    alt: "Luz dourada descendo do teto do Akwu",
  },
  {
    chave: "home-contos",
    titulo: "Cartão dos Contos",
    onde: "O cartão dos Contos, na página inicial.",
    url: null,
  },
  {
    chave: "slot-mundo",
    titulo: "Abertura do Mundo",
    onde: "A abertura da página do Mundo.",
    url: imagemExemplo("#b9a7d6", "#20323a"),
  },
]

const meta = {
  title: "Admin/Banners",
  component: Banners,
  decorators: [comToaster],
  args: { itens: ITENS },
} satisfies Meta<typeof Banners>
export default meta
type Story = StoryObj<typeof meta>

export const Padrao: Story = {}
export const SemImagem: Story = { args: { itens: ITENS.map((i) => ({ ...i, url: null })) } }
export const Celular: Story = { globals: { viewport: { value: "mobile1", isRotated: false } } }
/** As descrições de todas as imagens, recolhidas num grupo só (1 controle à vista). */
export const Descricoes: Story = {
  render: () => <DescricoesDosBanners grupos={[{ id: "inicial", titulo: "Página inicial", itens: ITENS.map((i) => ({ ...i, alt: i.alt ?? "" })) }]} />,
}
