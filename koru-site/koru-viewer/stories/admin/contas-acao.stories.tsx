import type { Meta, StoryObj } from "@storybook/nextjs-vite"

import { ContasAcao } from "@/components/admin/contas-acao"
import { comToaster } from "./_amostras"

/* A única primária de Site → Contas (R6: PAR-03, HEU-11), nos 3 estados da tela. */
const meta = {
  title: "Admin/ContasAcao",
  component: ContasAcao,
  decorators: [comToaster],
  args: {
    contas: [
      { nome: "Lia", email: "lia@exemplo.com", desde: "2026-11-02T10:00:00.000Z" },
      { nome: null, email: "sem-nome@exemplo.com", desde: "2026-10-28T18:30:00.000Z" },
    ],
  },
} satisfies Meta<typeof ContasAcao>
export default meta
type Story = StoryObj<typeof meta>

/** Com contas: baixa a planilha (.csv). */
export const ComContas: Story = {}
/** Sem contas: copia o link para criar conta. */
export const SemContas: Story = { args: { contas: [] } }
/** Erro ao carregar: tenta de novo. */
export const Erro: Story = { args: { contas: null } }
