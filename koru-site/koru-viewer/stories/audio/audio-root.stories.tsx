import type { Meta, StoryObj } from "@storybook/nextjs-vite"

import { AudioRoot } from "@/components/audio/audio-root"
import { audioParado, audioPausado } from "./_audio"

/* Raiz do áudio: espaçador + mini-player (import dinâmico) quando há faixa. */
const meta = {
  title: "Audio/AudioRoot",
  component: AudioRoot,
  parameters: { layout: "fullscreen" },
  decorators: [
    (Story) => (
      <div className="min-h-[60vh]">
        <p className="site-container py-6 font-serif text-read">O campo. O teto do Akwu baixando para o Temu.</p>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof AudioRoot>
export default meta
type Story = StoryObj<typeof meta>

/** Nada tocando: a raiz não desenha nada. */
export const Parado: Story = { loaders: [async () => audioParado()] }
export const ComFaixaPausada: Story = { loaders: [async () => audioPausado(false)] }
