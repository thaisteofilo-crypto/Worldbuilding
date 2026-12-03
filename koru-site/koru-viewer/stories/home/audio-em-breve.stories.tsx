import type { Meta, StoryObj } from "@storybook/nextjs-vite"

import { AudioEmBreve } from "@/components/home/audio-em-breve"

/* "Ouvir" do hero quando a obra ainda não tem faixa publicada: desabilitado, com o motivo no rótulo. */
/* MOB-01 (2026-11-04): o rótulo quebra em duas linhas (min-h, sem altura fixa) no celular e com texto a 200%. */
const meta = {
  title: "Home/AudioEmBreve",
  component: AudioEmBreve,
} satisfies Meta<typeof AudioEmBreve>
export default meta
type Story = StoryObj<typeof meta>

export const Padrao: Story = {}
