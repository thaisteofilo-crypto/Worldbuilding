import type { Meta, StoryObj } from "@storybook/nextjs-vite"

import { AjusteTexto } from "@/components/leitura/ajuste-texto"
import { TextoAmostra } from "./amostras"

/* A−/A+: 5 passos guardados no aparelho (localStorage "koru:texto"); muda a --escala da coluna. */
const meta = {
  title: "Leitura/AjusteTexto",
  component: AjusteTexto,
} satisfies Meta<typeof AjusteTexto>
export default meta
type Story = StoryObj<typeof meta>

export const Padrao: Story = {}

/** Com a coluna de leitura abaixo: A−/A+ muda o tamanho do texto ao vivo. */
export const ComTexto: Story = {
  render: (args) => (
    <div className="flex flex-col gap-8">
      <AjusteTexto {...args} />
      <TextoAmostra secoes={1} />
    </div>
  ),
}
