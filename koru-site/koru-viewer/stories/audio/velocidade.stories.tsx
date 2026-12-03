import type { Meta, StoryObj } from "@storybook/nextjs-vite"

import { Velocidade } from "@/components/audio/velocidade"
import { audioParado } from "./_audio"

/* Botão cíclico: 0,75 · 1 · 1,25 · 1,5 · 2×. Cada clique avança um passo na store. */
const meta = {
  title: "Audio/Velocidade",
  component: Velocidade,
  loaders: [async () => audioParado()],
} satisfies Meta<typeof Velocidade>
export default meta
type Story = StoryObj<typeof meta>

export const Padrao: Story = {}
