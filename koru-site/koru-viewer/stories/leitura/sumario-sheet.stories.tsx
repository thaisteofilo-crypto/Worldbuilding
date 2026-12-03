import type { Meta, StoryObj } from "@storybook/nextjs-vite"
import type * as React from "react"

import { SumarioSheet } from "@/components/leitura/sumario-sheet"
import { ComNavegacao, ITENS, OBRAS, TextoAmostra, type ChaveObra } from "./amostras"

type Args = Omit<React.ComponentProps<typeof SumarioSheet>, "obra"> & { obra: ChaveObra }

/* Sumário do mobile: o flutuante abre um sheet da base com o painel de leitura. */
const meta = {
  title: "Leitura/SumarioSheet",
  parameters: { layout: "fullscreen" },
  globals: { viewport: { value: "mobile1", isRotated: false } },
  args: { obra: "amara", itens: ITENS, abertoInicial: false },
  argTypes: {
    obra: { control: "select", options: Object.keys(OBRAS) },
    itens: { control: false },
    extras: { control: false },
  },
  render: ({ obra, ...args }) => (
    <ComNavegacao obra={OBRAS[obra]}>
      <div className="site-container py-8">
        <TextoAmostra slug={OBRAS[obra].slug} secoes={2} />
      </div>
      <div className="fixed bottom-6 right-5">
        <SumarioSheet obra={OBRAS[obra]} {...args} />
      </div>
    </ComNavegacao>
  ),
} satisfies Meta<Args>
export default meta
type Story = StoryObj<typeof meta>

export const Fechado: Story = {}
export const Aberto: Story = { args: { abertoInicial: true } }
export const CapituloAberto: Story = { args: { obra: "capitulo", abertoInicial: true } }
