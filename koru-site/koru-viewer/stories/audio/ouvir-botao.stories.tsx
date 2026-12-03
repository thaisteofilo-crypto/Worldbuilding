import type { Meta, StoryObj } from "@storybook/nextjs-vite"

import { OuvirBotao } from "@/components/audio/ouvir-botao"
import { audioParado, ofertaAmara } from "./_audio"

/* Flutuante "Ouvir" do mobile. Some quando a faixa da página já está carregada. */
const meta = {
  title: "Audio/OuvirBotao",
  component: OuvirBotao,
  loaders: [async () => audioParado()],
  args: { oferta: ofertaAmara() },
} satisfies Meta<typeof OuvirBotao>
export default meta
type Story = StoryObj<typeof meta>

export const Padrao: Story = {}
/** Página sem faixa publicada: não renderiza nada. */
export const SemFaixa: Story = { args: { oferta: null } }
