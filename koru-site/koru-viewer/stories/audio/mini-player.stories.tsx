import type { Meta, StoryObj } from "@storybook/nextjs-vite"

import { MiniPlayer } from "@/components/audio/mini-player"
import { definirLeitura } from "@/components/audio/audio-store"
import { audioCarregando, audioComErro, audioParado, audioPausado } from "./_audio"

/* Mini-player fixo na base (64px + safe-area). Só existe com uma faixa
 * carregada. Todos os botões são círculos ou pílulas com `.press` (encolhe
 * a 0.97 no toque, cor em 150ms; hover só com mouse). */
const meta = {
  title: "Audio/MiniPlayer",
  component: MiniPlayer,
  parameters: { layout: "fullscreen" },
  decorators: [
    (Story) => (
      <div className="min-h-[60vh]">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof MiniPlayer>
export default meta
type Story = StoryObj<typeof meta>

/** Fora da leitura: play/pausa, miniatura, ±15 s e "Mais". */
export const Pausado: Story = { loaders: [async () => audioPausado(false)] }
/** Numa página de leitura com a faixa dela: sem play/pausa (é o "Ouvir" da caixa de controles, R6); título, ±15 s e "Mais". */
export const NaLeitura: Story = {
  loaders: [
    async () => {
      audioPausado()
      definirLeitura(true)
    },
  ],
}
/** Esperando o arquivo: o ícone do play pulsa devagar (sem piscar). */
export const Carregando: Story = { loaders: [async () => audioCarregando(false)] }
/** Erro: frase humana e "Tentar de novo". */
export const ComErro: Story = { loaders: [async () => audioComErro(false)] }
/** Nada carregado: não renderiza. */
export const Parado: Story = { loaders: [async () => audioParado()] }
