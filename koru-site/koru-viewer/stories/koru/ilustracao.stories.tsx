import type { Meta, StoryObj } from "@storybook/nextjs-vite"

import { Ilustracao } from "@/components/koru/ilustracao"

/* data: URL não passa pelo otimizador do Next (que não existe no Storybook). */
const SVG = `data:image/svg+xml;utf8,${encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 532 200"><defs><linearGradient id="g" x2="0" y2="1"><stop offset="0" stop-color="#e8d9a8"/><stop offset="1" stop-color="#7a6aa8"/></linearGradient></defs><rect width="532" height="200" fill="url(#g)"/></svg>`
)}`

const meta = {
  title: "Koru/Ilustracao",
  component: Ilustracao,
  args: { nome: "inicio", alt: "", proporcao: 2.66, admin: false },
  argTypes: {
    nome: {
      control: "select",
      options: ["inicio", "livro", "contos", "mundo", "vazio", "nao-encontrado", "manutencao", "entrar"],
    },
  },
} satisfies Meta<typeof Ilustracao>
export default meta
type Story = StoryObj<typeof meta>

export const Grafismo: Story = { name: "Sem imagem (grafismo Doppler)" }
export const EspacoParaImagem: Story = { args: { espaco: "Hero da home" } }
export const AdminSemImagem: Story = { args: { admin: true } }
export const ComImagem: Story = {
  args: { imagem: { url: SVG, alt: "Teto do Akwu em luz Oru", largura: 532, altura: 200 } },
}
export const Vazio: Story = { args: { nome: "vazio", proporcao: 1.6, className: "max-w-[420px]" } }
