import type { Meta, StoryObj } from "@storybook/nextjs-vite"
import { fn } from "storybook/test"

import { ErroMundo } from "@/components/lore/erro-mundo"

/* Erro de uma tela do Mundo: uma frase e "Tentar de novo". */
const meta = {
  title: "Lore/ErroMundo",
  component: ErroMundo,
  parameters: { layout: "fullscreen" },
  args: {
    error: new Error("Falha ao ler as perguntas"),
    reset: fn(),
    frase: "As perguntas ao mundo não chegaram agora.",
  },
  argTypes: { error: { control: false } },
  // ErroMundo só registra o erro no console em produção: a story abre sem console.error (BP-02).
} satisfies Meta<typeof ErroMundo>
export default meta
type Story = StoryObj<typeof meta>

export const Perguntas: Story = {}
export const Biblia: Story = { args: { frase: "Esta parte da bíblia não abriu agora." } }
export const Personagens: Story = { args: { frase: "A ficha não abriu. O rastro continua lá." } }
