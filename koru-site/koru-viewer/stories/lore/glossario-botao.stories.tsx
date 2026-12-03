import type { Meta, StoryObj } from "@storybook/nextjs-vite"

import { GlossarioBotao } from "@/components/lore/glossario-botao"
import { GLOSSARY, getGlossaryEntry } from "@/lib/glossary"

/* Termo marcado no texto: sublinhado tracejado; o clique abre o painel do glossário. */
/* LEI-08 (2026-11-04): o painel é pré-carregado no ócio; clique antes de chegar marca `aria-busy` (fundo mist-100, cursor de espera). */
/* R6, rodada 2 (A11Y-12): no desktop (popover), Esc devolve o foco ao termo; um só <button> cru, a exceção comentada de UI-02. */
const meta = {
  title: "Lore/GlossarioBotao",
  component: GlossarioBotao,
  args: { entrada: getGlossaryEntry("Bomi Veh")!, children: "Bomi Veh" },
  argTypes: {
    entrada: {
      control: "select",
      options: GLOSSARY.map((e) => e.term),
      mapping: Object.fromEntries(GLOSSARY.map((e) => [e.term, e])),
    },
  },
  render: (args) => (
    <p className="max-w-[31em] font-serif text-read">
      Temiku parou onde o <GlossarioBotao {...args} /> mudava de cor sob os cascos, do lilás para algo mais escuro.
    </p>
  ),
} satisfies Meta<typeof GlossarioBotao>
export default meta
type Story = StoryObj<typeof meta>

export const BomiVeh: Story = {}
/** Termo de personagem: o painel traz a bolinha e leva à ficha. */
export const Personagem: Story = { args: { entrada: getGlossaryEntry("Kairo")!, children: "Kairo" } }
