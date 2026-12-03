import type { Meta, StoryObj } from "@storybook/nextjs-vite"

import { ContasLeitoras } from "@/components/admin/leitoras"

/*
 * R6 · Leitoras → Contas (antes Site → Cadastros, pedido do E4): quem
 * criou conta, só consulta, com o aviso sobre quem lê sem conta.
 */
const meta = {
  title: "Admin/Leitoras/Contas",
  component: ContasLeitoras,
  args: {
    contas: [
      { id: "1", nome: "Leitora de exemplo", email: "leitora@exemplo.com", desde: "2026-11-20T10:00:00.000Z" },
      { id: "2", nome: null, email: "outra@exemplo.com", desde: "2026-11-02T18:30:00.000Z" },
    ],
  },
} satisfies Meta<typeof ContasLeitoras>
export default meta
type Story = StoryObj<typeof meta>

export const ComContas: Story = {}
export const SemContas: Story = { args: { contas: [] } }
export const ErroAoCarregar: Story = { args: { contas: null } }
