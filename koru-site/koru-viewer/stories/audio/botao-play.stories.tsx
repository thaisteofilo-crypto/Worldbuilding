import type { Meta, StoryObj } from "@storybook/nextjs-vite"

import { BotaoPlay } from "@/components/audio/player-sumario"
import { audioCarregando, audioComErro, audioOferecido, audioPausado } from "./_audio"

const meta = {
  title: "Audio/BotaoPlay",
  component: BotaoPlay,
  args: { grande: false },
  argTypes: { grande: { control: "boolean" } },
} satisfies Meta<typeof BotaoPlay>
export default meta
type Story = StoryObj<typeof meta>

/** Antes do primeiro toque: rótulo "Ouvir <obra>". */
export const Oferecido: Story = { loaders: [async () => audioOferecido()] }
export const Pausado: Story = { loaders: [async () => audioPausado()] }
export const Grande: Story = { args: { grande: true }, loaders: [async () => audioPausado()] }
export const ComErro: Story = { loaders: [async () => audioComErro()] }
/** Carregando: três pontos em onda no lugar do ícone (forma, não opacidade; IDV-03). */
export const Carregando: Story = { loaders: [async () => audioCarregando()] }
