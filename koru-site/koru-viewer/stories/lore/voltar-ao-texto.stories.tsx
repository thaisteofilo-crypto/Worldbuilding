import type { Meta, StoryObj } from "@storybook/nextjs-vite"

import { VoltarAoTexto } from "@/components/lore/voltar-ao-texto"

/* "Voltar ao texto" na ficha: pela prop `de` ou pelo ?de= da URL. */
const meta = {
  title: "Lore/VoltarAoTexto",
  component: VoltarAoTexto,
  args: { de: "/contos/amara" },
} satisfies Meta<typeof VoltarAoTexto>
export default meta
type Story = StoryObj<typeof meta>

export const PelaProp: Story = {}
/** Lido de ?de=/livro/05 (useSearchParams). */
export const PelaUrl: Story = {
  args: { de: null },
  parameters: { nextjs: { navigation: { query: { de: "/livro/05" } } } },
}
/** Sem leitura de origem: não renderiza. */
export const SemOrigem: Story = { args: { de: null } }
