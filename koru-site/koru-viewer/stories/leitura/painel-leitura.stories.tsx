import type { Meta, StoryObj } from "@storybook/nextjs-vite"
import type * as React from "react"

import { PainelLeitura } from "@/components/leitura/painel-leitura"
import { ComNavegacao, ITENS, OBRAS, type ChaveObra } from "./amostras"

type Args = Omit<React.ComponentProps<typeof PainelLeitura>, "obra"> & { obra: ChaveObra }

/*
 * Conteúdo do sheet "Sumário" (R6): sumário com a linha de progresso e os
 * extras da obra. Ouvir, tamanho da letra e as ações raras ficam na caixa
 * de controles (Leitura/ControlesLeitura). O antigo painel lateral do
 * desktop não existe mais: o sumário fica a 1 toque (PAR-05).
 */
const meta = {
  title: "Leitura/PainelLeitura",
  args: { obra: "amara", itens: ITENS },
  argTypes: {
    obra: { control: "select", options: Object.keys(OBRAS) },
    itens: { control: false },
    extras: { control: false },
  },
  render: ({ obra, ...args }) => (
    <ComNavegacao obra={OBRAS[obra]}>
      <div className="w-[22rem] rounded-md border border-mist-200 bg-paper px-[18px] pb-2 pt-4">
        <PainelLeitura obra={OBRAS[obra]} {...args} />
      </div>
    </ComNavegacao>
  ),
} satisfies Meta<Args>
export default meta
type Story = StoryObj<typeof meta>

export const Conto: Story = {}
/** No livro, o sumário lista os capítulos; as seções do capítulo aberto ficam dentro dele. */
export const Capitulo: Story = { args: { obra: "capitulo" } }
export const Biblia: Story = { args: { obra: "biblia" } }
export const Mundo: Story = { args: { obra: "mundo" } }
export const ComExtras: Story = {
  args: {
    extras: (
      <section className="border-t border-mist-200 pt-3">
        <p className="font-sans text-leitura-rotulo font-bold uppercase">Neste conto</p>
        <ul className="mt-2 flex flex-col gap-1 font-sans text-ui">
          <li>Amara</li>
          <li>Oruku</li>
          <li>Bomi Veh</li>
        </ul>
      </section>
    ),
  },
}
