import type { Meta, StoryObj } from "@storybook/nextjs-vite"

import { AbasSite } from "@/components/admin/abas-site"

/*
 * As 4 abas de Site com a aba atual vinda da rota (R6: HIE-03, ADM-12).
 * Imagens também marca "ver no site"; Contas é a tela de quem criou conta.
 */
const meta = {
  title: "Admin/AbasSite",
  component: AbasSite,
  args: { esperando: 3 },
  parameters: { nextjs: { navigation: { pathname: "/admin/arquivo/imagens" } } },
} satisfies Meta<typeof AbasSite>
export default meta
type Story = StoryObj<typeof meta>

export const Imagens: Story = {}
export const VerNoSite: Story = { parameters: { nextjs: { navigation: { pathname: "/admin/arquivo/ao-vivo" } } } }
export const Textos: Story = { parameters: { nextjs: { navigation: { pathname: "/admin/arquivo/configuracoes" } } } }
export const PerguntasSemEspera: Story = { args: { esperando: 0 }, parameters: { nextjs: { navigation: { pathname: "/admin/arquivo/conversas" } } } }
export const Contas: Story = { parameters: { nextjs: { navigation: { pathname: "/admin/arquivo/cadastros" } } } }
export const Celular: Story = { globals: { viewport: { value: "mobile1", isRotated: false } } }
