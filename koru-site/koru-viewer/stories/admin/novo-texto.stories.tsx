import type { Meta, StoryObj } from "@storybook/nextjs-vite"

import { NovoTexto } from "@/components/admin/novo-texto"
import { comToaster } from "./_amostras"

/*
 * "Escrever → Novo texto": título, tipo em segmentado (Conto, Capítulo…),
 * 1 botão e, logo abaixo, a área de escrita larga. Criar abre o documento. No Storybook a ação do servidor não
 * responde (sem conta): o aviso de erro humano aparece no toast.
 * 2026-11-04: rascunho criado sozinho na primeira gravação com título; antes disso o texto fica no aparelho (HEU-03).
 */
const meta = {
  title: "Admin/NovoTexto",
  component: NovoTexto,
  parameters: { layout: "fullscreen" },
  decorators: [comToaster, (Story) => <div className="mx-auto max-w-[960px] px-5 py-8"><Story /></div>],
} satisfies Meta<typeof NovoTexto>
export default meta
type Story = StoryObj<typeof meta>

export const Padrao: Story = {}
