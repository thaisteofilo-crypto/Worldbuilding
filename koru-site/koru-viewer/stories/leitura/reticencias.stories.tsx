import type { Meta, StoryObj } from "@storybook/nextjs-vite"

import { Reticencias } from "@/components/leitura/reticencias"

/*
 * Espera por forma (IDV-03): três pontos que sobem e descem por transform.
 * O texto ao lado nunca perde opacidade. Sob movimento reduzido, parados.
 * Usada em "Procurando a resposta", no chat da leitura, na busca lenta e
 * no botão de play enquanto o áudio carrega.
 */
const meta = {
  title: "Leitura/Reticencias",
  component: Reticencias,
} satisfies Meta<typeof Reticencias>
export default meta
type Story = StoryObj<typeof meta>

export const NaFrase: Story = {
  render: () => (
    <p className="font-serif text-read">
      Procurando a resposta
      <Reticencias />
    </p>
  ),
}

export const NoBotaoRedondo: Story = {
  render: () => (
    <span className="inline-flex size-11 items-center justify-center rounded-full bg-ink text-paper">
      <Reticencias className="m-0 text-[20px]" />
    </span>
  ),
}
