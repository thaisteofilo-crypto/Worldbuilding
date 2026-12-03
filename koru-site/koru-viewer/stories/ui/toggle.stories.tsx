import type { Meta, StoryObj } from "@storybook/nextjs-vite"
import { TextBIcon } from "@phosphor-icons/react"

import { Toggle } from "@/components/ui/toggle"

/* Botão de duas posições (aria-pressed). Ligado: mist-200 com fio interno. */
const meta = {
  title: "UI/Toggle",
  component: Toggle,
  args: { "aria-label": "Negrito", children: <TextBIcon aria-hidden="true" weight="bold" /> },
} satisfies Meta<typeof Toggle>
export default meta
type Story = StoryObj<typeof meta>

export const Desligado: Story = {}
export const Ligado: Story = { args: { defaultPressed: true } }
export const ComContorno: Story = { args: { outlined: true } }
export const ComTexto: Story = { args: { children: "Mostrar notas", "aria-label": undefined, outlined: true } }
export const Desabilitado: Story = { args: { disabled: true } }
export const Erro: Story = { args: { "aria-invalid": true } }
