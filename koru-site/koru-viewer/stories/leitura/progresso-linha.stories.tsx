import type { Meta, StoryObj } from "@storybook/nextjs-vite"

import { ProgressoLinha } from "@/components/leitura/progresso-linha"
import { TextoAmostra } from "./amostras"

/* Linha de progresso do sumário: preto sobre trilho sage. Role o texto para ela crescer. */
const meta = {
  title: "Leitura/ProgressoLinha",
  component: ProgressoLinha,
  parameters: { layout: "fullscreen" },
  render: () => (
    <div className="site-container py-6">
      <div className="sticky top-0 z-10 bg-paper py-4">
        <ProgressoLinha />
      </div>
      <TextoAmostra />
    </div>
  ),
} satisfies Meta<typeof ProgressoLinha>
export default meta
type Story = StoryObj<typeof meta>

export const AoRolar: Story = {}
/** Sem texto observado: trilho vazio. */
export const Vazia: Story = { render: () => <ProgressoLinha /> }
