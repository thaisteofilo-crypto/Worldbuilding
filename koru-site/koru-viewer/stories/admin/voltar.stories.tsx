import type { Meta, StoryObj } from "@storybook/nextjs-vite"

import { Voltar } from "@/components/admin/voltar"

const meta = {
  title: "Admin/Voltar",
  component: Voltar,
  args: { href: "/admin", children: "Escrever" },
} satisfies Meta<typeof Voltar>
export default meta
type Story = StoryObj<typeof meta>

export const Inicio: Story = {}
export const Arquivo: Story = { args: { href: "/admin/arquivo", children: "Arquivo" } }
export const Leitoras: Story = { args: { href: "/admin/leitoras", children: "Leitoras" } }
