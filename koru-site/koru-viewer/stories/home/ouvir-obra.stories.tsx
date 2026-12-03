import type { Meta, StoryObj } from "@storybook/nextjs-vite"

import { OuvirObra } from "@/components/home/ouvir-obra"
import { AudioEmBreve } from "@/components/home/audio-em-breve"
import { MUNDO, CATALOGO } from "@/lib/navigation"
import { ofertaDe } from "../leitura/amostras"

/*
 * "Ouvir" de um slide do hero. A faixa de amostra não existe no Storybook:
 * o clique entra em "carregando" e cai no erro da store do áudio.
 */
const meta = {
  title: "Home/OuvirObra",
  component: OuvirObra,
  args: { oferta: ofertaDe(MUNDO), rotulo: "Ouvir as regras" },
  argTypes: { oferta: { control: false } },
} satisfies Meta<typeof OuvirObra>
export default meta
type Story = StoryObj<typeof meta>

export const Padrao: Story = {}
export const Manifesto: Story = {
  args: { oferta: ofertaDe(CATALOGO.biblia[0]), rotulo: "Ouvir o manifesto" },
}
/** Lado a lado com o estado sem faixa: mesma largura, sem salto. */
export const ComAudioEmBreve: Story = {
  render: (args) => (
    <div className="flex flex-wrap gap-3">
      <OuvirObra {...args} />
      <AudioEmBreve />
    </div>
  ),
}
