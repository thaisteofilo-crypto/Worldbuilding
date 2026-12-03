import type { Meta, StoryObj } from "@storybook/nextjs-vite"

import { Origens } from "@/components/admin/leitoras"
import { RESUMO_LEITORAS } from "./_leitoras-amostra"

/* R6 · ADM-13: origens juntadas por rede (Instagram, Substack, Google, Direto, Outros), com % do total. */
const meta = {
  title: "Admin/Origens",
  component: Origens,
  args: { origens: RESUMO_LEITORAS.origens },
} satisfies Meta<typeof Origens>
export default meta
type Story = StoryObj<typeof meta>

export const CincoRedes: Story = {}
export const UmaOrigem: Story = { args: { origens: [{ origem: "Direto", visitas: 1 }] } }
