import type { Meta, StoryObj } from "@storybook/nextjs-vite"

import { FaixaMeses } from "@/components/nav/faixa-meses"

/*
 * Faixa dos 12 meses no topo do leitor (paleta do calendário). Decorativa
 * (aria-hidden), 6px; único lugar de março, maio e agosto, que nunca ficam
 * atrás de texto.
 */
const meta = {
  title: "Nav/FaixaMeses",
  component: FaixaMeses,
  parameters: { layout: "fullscreen" },
} satisfies Meta<typeof FaixaMeses>
export default meta
type Story = StoryObj<typeof meta>

export const Padrao: Story = {}
export const Celular: Story = {
  name: "Celular (390)",
  decorators: [(Story) => <div style={{ width: 390 }}>{Story()}</div>],
}
