import type { Meta, StoryObj } from "@storybook/nextjs-vite"

import { CampoAlt } from "@/components/admin/grade-imagens"
import { comToaster } from "./_amostras"

/* Salva ao sair do campo via /api/admin/imagens: no Storybook o aviso mostra o erro. */
const meta = {
  title: "Admin/CampoAlt",
  component: CampoAlt,
  decorators: [comToaster, (Story) => <div className="max-w-sm"><Story /></div>],
  args: { uso: "home", chave: "slot-inicio", inicial: "" },
} satisfies Meta<typeof CampoAlt>
export default meta
type Story = StoryObj<typeof meta>

export const Vazio: Story = {}
export const Preenchido: Story = { args: { inicial: "Luz dourada descendo do teto do Akwu, filtrada pelos Ariku" } }
