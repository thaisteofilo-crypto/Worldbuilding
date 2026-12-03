import type { Meta, StoryObj } from "@storybook/nextjs-vite"

import { Retomar } from "@/components/home/retomar"
import { MUNDO } from "@/lib/navigation"

/*
 * R6 (PAR-01 T2): faixa "Continuar" da home. Sem leitura salva fica oculta
 * (a story "Sem leitura salva" aparece vazia de propósito). Com leitura
 * salva vira a única pílula preta da tela, 1 toque até o parágrafo exato.
 */
const meta = {
  title: "Home/Retomar",
  component: Retomar,
  args: { padrao: MUNDO },
  decorators: [
    (Story) => (
      <div data-home-hero="" className="group/home min-h-24 p-6">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof Retomar>
export default meta
type Story = StoryObj<typeof meta>

export const SemLeituraSalva: Story = {
  beforeEach: () => {
    for (const k of Object.keys(localStorage)) if (k.startsWith("koru:progresso:")) localStorage.removeItem(k)
  },
}

export const ComLeituraSalva: Story = {
  beforeEach: () => {
    localStorage.setItem(
      "koru:progresso:contos/amara",
      JSON.stringify({ slug: "contos/amara", paragrafo: "p-40", pct: 0.42, atualizadoEm: new Date().toISOString() })
    )
    return () => localStorage.removeItem("koru:progresso:contos/amara")
  },
}
