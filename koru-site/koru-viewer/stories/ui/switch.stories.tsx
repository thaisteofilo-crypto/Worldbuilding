import type { Meta, StoryObj } from "@storybook/nextjs-vite"

import { Switch } from "@/components/ui/switch"
import { Label } from "@/components/ui/label"

/* Interruptor: trilho mist-200 desligado, ink ligado. */
const meta = {
  title: "UI/Switch",
  component: Switch,
  render: (args) => (
    <div className="flex min-h-11 items-center gap-3">
      <Switch id="sw" {...args} />
      <Label htmlFor="sw">Receber avisos de capítulo novo</Label>
    </div>
  ),
} satisfies Meta<typeof Switch>
export default meta
type Story = StoryObj<typeof meta>

export const Desligado: Story = {}
export const Ligado: Story = { args: { defaultChecked: true } }
export const Pequeno: Story = { args: { size: "sm", defaultChecked: true } }
export const Desabilitado: Story = { args: { disabled: true } }
export const DesabilitadoLigado: Story = { args: { disabled: true, defaultChecked: true } }
export const Erro: Story = { args: { "aria-invalid": true } }
