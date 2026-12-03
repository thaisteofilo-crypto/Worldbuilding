import type { Meta, StoryObj } from "@storybook/nextjs-vite"

import { SecaoBanners } from "@/components/admin/secao-banners"
import { comToaster, imagemExemplo } from "./_amostras"

/* Banners aberto na tela de Arquivo (IDV-06: 3 toques), com a ação em pílula em cada item (FORM-01). */
const TODOS = [
  // R6 rodada 2: só slot-inicio e as "Outras telas" aparecem (as demais chaves ficam fora dos grupos).
  { chave: "slot-inicio", titulo: "Topo da página inicial", url: imagemExemplo("#e7c873", "#3d3a52"), alt: "Luz dourada do teto do Akwu" },
  { chave: "home-livro", titulo: "Cartão do Livro", url: null },
  { chave: "home-contos", titulo: "Cartão dos Contos", url: imagemExemplo("#b9a7d6", "#20323a") },
  { chave: "home-mundo", titulo: "Cartão do Mundo", url: null },
  { chave: "slot-livro", titulo: "Abertura do Livro", url: null, alt: "" },
  { chave: "slot-contos", titulo: "Abertura dos Contos", url: null, alt: "" },
  { chave: "slot-mundo", titulo: "Abertura do Mundo", url: imagemExemplo("#9fb7c9", "#2b2b2b"), alt: "Bomi Veh lilás, em eco horizontal" },
  { chave: "slot-entrar", titulo: "Tela de entrar", url: null, alt: "" },
  { chave: "slot-vazio", titulo: "Aviso de vazio", url: null, alt: "" },
  { chave: "slot-nao-encontrado", titulo: "Página não encontrada", url: null, alt: "" },
  { chave: "slot-manutencao", titulo: "Manutenção", url: null, alt: "" },
]

const meta = {
  title: "Admin/SecaoBanners",
  component: SecaoBanners,
  decorators: [comToaster],
  args: { todos: TODOS },
} satisfies Meta<typeof SecaoBanners>
export default meta
type Story = StoryObj<typeof meta>

export const Completa: Story = {}
export const SoPaginaInicial: Story = { args: { todos: TODOS.slice(0, 4) } }
