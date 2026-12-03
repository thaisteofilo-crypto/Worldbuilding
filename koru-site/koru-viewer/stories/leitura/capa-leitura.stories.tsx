import type { Meta, StoryObj } from "@storybook/nextjs-vite"
import type * as React from "react"

import { CapaLeitura } from "@/components/leitura/capa-leitura"
import { OBRAS, type ChaveObra } from "./amostras"

type Args = Omit<React.ComponentProps<typeof CapaLeitura>, "obra"> & { obra: ChaveObra }

/*
 * Faixa de abertura da leitura. Sem imagem, o grafismo Doppler da obra
 * (a rota /grafismo não existe no Storybook: a faixa fica só no mist-100).
 */
const meta = {
  title: "Leitura/CapaLeitura",
  parameters: { layout: "fullscreen" },
  args: { obra: "amara" },
  argTypes: {
    obra: { control: "select", options: Object.keys(OBRAS) },
    slot: { control: "inline-radio", options: [undefined, "livro", "contos"] },
    imagem: { control: false },
  },
  render: ({ obra, ...args }) => <CapaLeitura obra={OBRAS[obra]} {...args} />,
} satisfies Meta<Args>
export default meta
type Story = StoryObj<typeof meta>

export const Grafismo: Story = {}
export const Capitulo: Story = { args: { obra: "capitulo", slot: "livro" } }

/** Imagem da autora no slot (aqui um SVG da série Doppler em public/). */
export const ComImagem: Story = {
  args: {
    obra: "amara",
    slot: "contos",
    imagem: {
      url: "/grafismos/doppler/02-lente-horizontal-cor.svg",
      alt: "Lente horizontal em listras lilás e azul-frio",
      largura: 1400,
      altura: 600,
    },
  },
}
