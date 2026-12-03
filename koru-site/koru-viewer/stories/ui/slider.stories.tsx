import type { Meta, StoryObj } from "@storybook/nextjs-vite"

import { Slider } from "@/components/ui/slider"

/* Controle deslizante: trilho mist-200, faixa ink, alça paper com fio de tinta. */
const meta = {
  title: "UI/Slider",
  component: Slider,
  decorators: [(Story) => <div className="w-72"><Story /></div>],
  args: { "aria-label": "Tamanho da letra" },
} satisfies Meta<typeof Slider>
export default meta
type Story = StoryObj<typeof meta>

export const Padrao: Story = { args: { defaultValue: [40] } }
export const Faixa: Story = { args: { defaultValue: [20, 70], "aria-label": "Intervalo de capítulos" } }
export const Passos: Story = { args: { defaultValue: [3], min: 1, max: 5, step: 1 } }
export const Desabilitado: Story = { args: { defaultValue: [40], disabled: true } }
export const Vertical: Story = {
  args: { defaultValue: [60], orientation: "vertical" },
  decorators: [(Story) => <div className="h-48"><Story /></div>],
}
