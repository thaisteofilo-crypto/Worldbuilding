import type { Meta, StoryObj } from "@storybook/nextjs-vite"

import { GlossarioTermo } from "@/components/lore/glossario-termo"
import { GLOSSARY } from "@/lib/glossary"

/* Termo do glossário no MDX. Termo desconhecido volta como texto puro. */
const meta = {
  title: "Lore/GlossarioTermo",
  component: GlossarioTermo,
  args: { termo: "Temu", children: "Temu" },
  argTypes: { termo: { control: "select", options: [...GLOSSARY.map((e) => e.term), "Desconhecido"] } },
  render: (args) => (
    <p className="max-w-[31em] font-serif text-read">
      O teto do Akwu baixou para o <GlossarioTermo {...args} />. Tudo visível, nada aquecido.
    </p>
  ),
} satisfies Meta<typeof GlossarioTermo>
export default meta
type Story = StoryObj<typeof meta>

export const Conhecido: Story = {}
export const Desconhecido: Story = { args: { termo: "lilás", children: "lilás" } }
