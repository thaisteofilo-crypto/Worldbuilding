import type { Meta, StoryObj } from "@storybook/nextjs-vite"
import type * as React from "react"

import { BotaoSumario } from "@/components/leitura/botao-sumario"
import { ComNavegacao, OBRAS, type ChaveObra } from "./amostras"

type Args = React.ComponentProps<typeof BotaoSumario> & { obra: ChaveObra }

/* Flutuante "Sumário" do mobile: pílula com rótulo e a bolinha na cor da obra. */
const meta = {
  title: "Leitura/BotaoSumario",
  component: BotaoSumario,
  args: { obra: "amara" },
  argTypes: {
    obra: { control: "select", options: Object.keys(OBRAS) },
    "aria-expanded": { control: "boolean" },
  },
  render: ({ obra, ...args }) => (
    <ComNavegacao obra={OBRAS[obra]}>
      <BotaoSumario {...args} />
    </ComNavegacao>
  ),
} satisfies Meta<Args>
export default meta
type Story = StoryObj<typeof meta>

export const Amara: Story = {}
export const Livro: Story = { args: { obra: "capitulo" } }
export const Beku: Story = { args: { obra: "beku" } }
export const Biblia: Story = { args: { obra: "biblia" } }
/** Sheet aberto: fundo mist-200. */
export const Aberto: Story = { args: { "aria-expanded": true } }
/** Dentro do mini-player: sem sombra de flutuante, 44px. */
export const NoMiniPlayer: Story = { args: { className: "shadow-none h-11" } }
