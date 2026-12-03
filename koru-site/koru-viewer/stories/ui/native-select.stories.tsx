import type { Meta, StoryObj } from "@storybook/nextjs-vite"

import { Label } from "@/components/ui/label"
import { NativeSelect, NativeSelectOptGroup, NativeSelectOption } from "@/components/ui/native-select"

/* Seletor nativo com o visual dos campos: 48px (padrao) ou 44px (compacto). */
const meta = {
  title: "UI/NativeSelect",
  component: NativeSelect,
  args: { id: "personagem", defaultValue: "" },
  render: (args) => (
    <div className="flex max-w-sm flex-col gap-1.5">
      <Label htmlFor={args.id}>Personagem</Label>
      <NativeSelect {...args}>
        <NativeSelectOption value="" disabled>
          Escolha uma pessoa
        </NativeSelectOption>
        <NativeSelectOptGroup label="Azuri">
          <NativeSelectOption value="amara">Amara</NativeSelectOption>
          <NativeSelectOption value="oruku">Oruku</NativeSelectOption>
        </NativeSelectOptGroup>
        <NativeSelectOptGroup label="Onkweri">
          <NativeSelectOption value="beku">Beku</NativeSelectOption>
        </NativeSelectOptGroup>
      </NativeSelect>
    </div>
  ),
} satisfies Meta<typeof NativeSelect>
export default meta
type Story = StoryObj<typeof meta>

export const Padrao: Story = {}
export const Compacto: Story = { args: { size: "compacto" } }
export const ComErro: Story = { args: { "aria-invalid": true } }
export const Desabilitado: Story = { args: { disabled: true, defaultValue: "amara" } }
