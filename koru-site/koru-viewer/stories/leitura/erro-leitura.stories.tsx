import type { Meta, StoryObj } from "@storybook/nextjs-vite"
import { fn } from "storybook/test"

import { ErroLeitura } from "@/components/leitura/erro-leitura"

/* Erro ao abrir um texto: 1 frase e 1 ação. */
const meta = {
  title: "Leitura/ErroLeitura",
  component: ErroLeitura,
  parameters: { layout: "fullscreen" },
  args: { tentarDeNovo: fn() },
} satisfies Meta<typeof ErroLeitura>
export default meta
type Story = StoryObj<typeof meta>

export const Padrao: Story = {}
