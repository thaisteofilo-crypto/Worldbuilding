import type { Meta, StoryObj } from "@storybook/nextjs-vite"

import { ListaConversas } from "@/components/admin/lista-conversas"
import { CONVERSAS, comToaster } from "./_amostras"

/*
 * "Aprovar"/"Ocultar" chamam /api/admin/conversas: no Storybook o aviso mostra o erro.
 * HEU-03 (2026-11-04): "Desfazer" mostra "Desfazendo…" e o aviso fica aberto até o
 * servidor responder ("Desfeito." ou o erro), como "Publicando…".
 */
const meta = {
  title: "Admin/ListaConversas",
  component: ListaConversas,
  decorators: [comToaster],
  args: { conversas: CONVERSAS },
} satisfies Meta<typeof ListaConversas>
export default meta
type Story = StoryObj<typeof meta>

export const Misturadas: Story = {}
export const TodasPendentes: Story = { args: { conversas: CONVERSAS.map((c) => ({ ...c, oculta: true })) } }
export const TodasNoSite: Story = { args: { conversas: CONVERSAS.map((c) => ({ ...c, oculta: false })) } }
export const Vazia: Story = { args: { conversas: [] } }
