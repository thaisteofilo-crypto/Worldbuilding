import type { Meta, StoryObj } from "@storybook/nextjs-vite"

import { AudioTardio } from "@/components/audio/audio-tardio"

/*
 * PERF-03: a raiz do áudio monta no primeiro gesto ou quando o navegador
 * fica ocioso (até 2 s). Não tem UI própria até haver faixa: sem áudio
 * publicado ("Áudio em breve") nada aparece. Ver Audio/AudioRoot e
 * Audio/MiniPlayer para o player.
 */
const meta = {
  title: "Audio/AudioTardio",
  component: AudioTardio,
  render: () => (
    <div className="flex flex-col gap-2">
      <p className="text-ui">Sem faixa publicada: a raiz do áudio monta em silêncio, sem nada visível.</p>
      <AudioTardio />
    </div>
  ),
} satisfies Meta<typeof AudioTardio>
export default meta
type Story = StoryObj<typeof meta>

export const SemFaixa: Story = {}
