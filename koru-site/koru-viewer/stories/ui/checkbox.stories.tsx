import type { Meta, StoryObj } from "@storybook/nextjs-vite"

import { Checkbox } from "@/components/ui/checkbox"

/* Caixa de marcar com rótulo inteiro clicável e alvo de 44px (UI-02). */
const meta = {
  title: "UI/Checkbox",
  component: Checkbox,
  args: { rotulo: "Não contar minhas leituras" },
} satisfies Meta<typeof Checkbox>
export default meta
type Story = StoryObj<typeof meta>

export const Desmarcada: Story = {}
export const Marcada: Story = { args: { defaultChecked: true } }
export const Desabilitada: Story = { args: { disabled: true } }
