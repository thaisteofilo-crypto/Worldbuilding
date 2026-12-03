import type { Meta, StoryObj } from "@storybook/nextjs-vite"

import { GlossarioPainel } from "@/components/lore/glossario-sheet"
import { CLASSE_TERMO } from "@/components/lore/glossario-classe"
import { getGlossaryEntry } from "@/lib/glossary"

/*
 * Painel do glossário (glossario-sheet.tsx): popover junto ao termo a partir
 * de 768px; abaixo disso, sheet da base (≤ 40% da altura), sem botão
 * "Fechar" (tocar fora ou Esc fecha). O link diz para onde vai: "Ver no
 * glossário" (termo) ou "Ver a ficha" (personagem). O popover nasce de 0.96
 * a partir do termo, 200ms ease-out.
 */
const meta = {
  title: "Lore/GlossarioPainel",
  component: GlossarioPainel,
  parameters: { layout: "centered" },
  args: {
    entrada: getGlossaryEntry("Luz Limiar")!,
    abertoInicial: true,
    gatilho: (
      <button type="button" className={CLASSE_TERMO}>
        Luz Limiar
      </button>
    ),
  },
  argTypes: { entrada: { control: false }, gatilho: { control: false } },
  decorators: [
    (Story) => (
      <div className="pt-48 font-serif text-read">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof GlossarioPainel>
export default meta
type Story = StoryObj<typeof meta>

export const Aberto: Story = {}
export const Fechado: Story = { args: { abertoInicial: false } }
export const Personagem: Story = {
  args: {
    entrada: getGlossaryEntry("Kairo")!,
    gatilho: (
      <button type="button" className={CLASSE_TERMO}>
        Kairo
      </button>
    ),
  },
}
