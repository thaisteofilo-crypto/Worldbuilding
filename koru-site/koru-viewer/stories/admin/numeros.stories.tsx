import type { Meta, StoryObj } from "@storybook/nextjs-vite"

import { Taxas } from "@/components/admin/leitoras"
import { RESUMO_LEITORAS } from "./_leitoras-amostra"

/* R6 · ADM-13: as 3 taxas do topo, uma por linha (rótulo, número, base; ordem na tela = DOM). O aviso sobre quem lê sem conta foi para "Contas". */
const meta = {
  title: "Admin/Leitoras/Taxas",
  component: Taxas,
  args: { resumo: RESUMO_LEITORAS },
} satisfies Meta<typeof Taxas>
export default meta
type Story = StoryObj<typeof meta>

export const Semana: Story = {}
export const Zerado: Story = { args: { resumo: { ...RESUMO_LEITORAS, entraram: 0, leram: 0, terminaram: 0, voltaram: 0 } } }
export const NumerosGrandes: Story = {
  args: { resumo: { ...RESUMO_LEITORAS, entraram: 128_430, leram: 64_210, terminaram: 20_388, voltaram: 14_902 } },
}
