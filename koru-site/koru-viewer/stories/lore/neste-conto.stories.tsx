import type { Meta, StoryObj } from "@storybook/nextjs-vite"

import { NesteConto } from "@/components/lore/neste-conto"

/* Personagens citados no texto, cada um a 1 toque da ficha. */
const meta = {
  title: "Lore/NesteConto",
  component: NesteConto,
  args: { personagens: ["amara", "oruku", "temiku"], titulo: "Neste conto", origem: "/contos/amara" },
  decorators: [
    (Story) => (
      <div className="max-w-xs">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof NesteConto>
export default meta
type Story = StoryObj<typeof meta>

export const Conto: Story = {}
export const Capitulo: Story = {
  args: { titulo: "Neste capítulo", personagens: ["temiku", "temi", "orike", "kairo"], origem: "/livro/06" },
}
/** Nenhum personagem citado: não renderiza. */
export const Vazio: Story = { args: { personagens: [] } }
