import type { Meta, StoryObj } from "@storybook/nextjs-vite"
import { MagnifyingGlassIcon } from "@phosphor-icons/react"

import { BuscaTardia } from "@/components/busca/busca-tardia"

/* Campo de /mundo sem lógica até a intenção (ou o ócio do navegador); depois vira BuscaCampo. */
const meta = {
  title: "Busca/BuscaTardia",
  component: BuscaTardia,
  args: {
    rotulo: "Buscar no Mundo",
    icone: <MagnifyingGlassIcon aria-hidden="true" className="size-5" />,
  },
  argTypes: { icone: { control: false } },
  decorators: [
    (Story) => (
      <div className="max-w-xl">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof BuscaTardia>
export default meta
type Story = StoryObj<typeof meta>

export const Padrao: Story = {}
