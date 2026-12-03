import type { Meta, StoryObj } from "@storybook/nextjs-vite"

import { LinhaSaude } from "@/components/admin/linha-saude"
import { SAUDE_OK, SAUDE_PROBLEMA } from "./_amostras"

const meta = {
  title: "Admin/LinhaSaude",
  component: LinhaSaude,
  args: { saude: SAUDE_OK },
} satisfies Meta<typeof LinhaSaude>
export default meta
type Story = StoryObj<typeof meta>

export const TudoNoAr: Story = {}
export const NuncaPublicou: Story = { args: { saude: { ...SAUDE_OK, ultimaPublicacao: null } } }
export const ComProblema: Story = { args: { saude: SAUDE_PROBLEMA } }
export const ProblemaComLinkInterno: Story = {
  args: {
    saude: {
      ...SAUDE_PROBLEMA,
      mensagem: "Um agendamento passou da hora e o texto não entrou no ar.",
      acao: { rotulo: "Abrir agendados", href: "/admin" },
      problemas: ["agendamento_atrasado"],
    },
  },
}
export const ProblemaSemAcao: Story = {
  args: {
    saude: { ...SAUDE_PROBLEMA, mensagem: "O último áudio não terminou de preparar.", acao: null, problemas: ["falha_audio"] },
  },
}
