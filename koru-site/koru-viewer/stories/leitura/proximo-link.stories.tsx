import type { Meta, StoryObj } from "@storybook/nextjs-vite"

import { ProximoLink } from "@/components/leitura/proximo-link"

/* "Próximo: [título]": pílula preta do fim do texto, largura total no mobile. */
const meta = {
  title: "Leitura/ProximoLink",
  component: ProximoLink,
  args: { origem: "livro/02", href: "/livro/03", titulo: "A cidade" },
} satisfies Meta<typeof ProximoLink>
export default meta
type Story = StoryObj<typeof meta>

export const Padrao: Story = {}
export const TituloLongo: Story = {
  args: { origem: "contos/amara", href: "/contos/oruku", titulo: "Oruku · Conto de Origem" },
}
export const Mobile: Story = { globals: { viewport: { value: "mobile1", isRotated: false } } }
