import type { Meta, StoryObj } from "@storybook/nextjs-vite"

import { BolinhaCor, PontoCor } from "@/components/koru/ponto-cor"

const meta = {
  title: "Koru/PontoCor",
  component: PontoCor,
  args: { cor: "var(--color-azulfrio)" },
} satisfies Meta<typeof PontoCor>
export default meta
type Story = StoryObj<typeof meta>

export const Padrao: Story = {}
export const AoLadoDoTexto: Story = {
  render: (args) => (
    <span className="inline-flex items-center gap-2 text-ui">
      <PontoCor {...args} /> A dissolução de Amara
    </span>
  ),
}
/** Sozinha (sem o nome ao lado), leva `label`: o nome vai para o leitor de tela (A11Y-07). */
export const ComRotulo: Story = {
  name: "Com rótulo (nome só para leitor de tela)",
  args: { cor: "var(--color-azulfrio)", label: "Temiku" },
}
export const Bolinhas: Story = {
  name: "BolinhaCor (md e sm)",
  render: () => (
    <div className="flex items-center gap-3">
      <BolinhaCor cor="var(--color-petroleo)" />
      <BolinhaCor cor="var(--color-petroleo)" tamanho="sm" />
      <BolinhaCor cor="var(--color-oru)" />
      <BolinhaCor cor="var(--color-temu)" />
    </div>
  ),
}
