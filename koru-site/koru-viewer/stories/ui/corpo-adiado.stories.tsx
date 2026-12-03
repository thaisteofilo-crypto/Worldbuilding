import type { Meta, StoryObj } from "@storybook/nextjs-vite"
import * as React from "react"

import { CorpoAdiado } from "@/components/ui/corpo-adiado"

/* Um filho que suspende para sempre: mostra o fallback do boundary. */
const nunca = new Promise<never>(() => {})
function Suspende(): React.ReactNode {
  React.use(nunca)
  return null
}

const meta = {
  title: "UI/CorpoAdiado",
  component: CorpoAdiado,
  // O esqueleto padrão ocupa a coluna da leitura (GRADE_LEITURA + .coluna): veja em tela cheia.
  parameters: { layout: "fullscreen" },
  args: { children: null },
} satisfies Meta<typeof CorpoAdiado>
export default meta
type Story = StoryObj<typeof meta>

export const Pronto: Story = {
  args: {
    children: (
      <p className="mx-auto max-w-[31em] font-serif text-obra">
        O Bomi Veh ainda estava lilás quando Temiku encostou a testa no chão do Akwu.
      </p>
    ),
  },
}
export const FallbackPadrao: Story = { name: "Carregando (fallback padrão)", args: { children: <Suspende /> } }
export const FallbackProprio: Story = {
  name: "Carregando (fallback próprio)",
  args: { children: <Suspende />, fallback: <p className="text-ui">Chegando do teto…</p> },
}
