import type { Meta, StoryObj } from "@storybook/nextjs-vite"

import { PlayerSumario } from "@/components/audio/player-sumario"
import { audioComErro, audioOferecido, audioPausado } from "./_audio"

const meta = {
  title: "Audio/PlayerSumario",
  component: PlayerSumario,
  args: { variante: "painel" },
  argTypes: { variante: { control: "inline-radio", options: ["painel", "sheet"] } },
  decorators: [
    (Story) => (
      <div className="max-w-sm">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof PlayerSumario>
export default meta
type Story = StoryObj<typeof meta>

/** Painel do sumário antes do primeiro toque: "Ouvir" e "Ouvir daqui". */
export const AntesDeOuvir: Story = { loaders: [async () => audioOferecido()] }
/** Sem mapa de parágrafos: só "Ouvir". */
export const AntesDeOuvirSemMapa: Story = { loaders: [async () => audioOferecido(false)] }
/** Faixa da página carregada e pausada: trilho, ±15 s, velocidade, modo imersivo. */
export const Pausado: Story = { loaders: [async () => audioPausado()] }
/** Player expandido do mini-player (relógio, "Ir ao texto", "Fechar o player"). */
export const Sheet: Story = { args: { variante: "sheet" }, loaders: [async () => audioPausado(false)] }
export const ComErro: Story = { loaders: [async () => audioComErro()] }
