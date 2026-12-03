import type { Meta, StoryObj } from "@storybook/nextjs-vite"
import { CheckIcon } from "@phosphor-icons/react"

import { Badge } from "@/components/ui/badge"

/*
 * Selo de texto: sempre tinta sobre papel ou areia, com fio de tinta. As
 * variantes legadas (destructive, success, warning, ghost, link) caem num
 * dos visuais de papel/areia; nenhuma usa cor para dizer o estado (A11Y-07).
 */
const VARIANTES = ["default", "primary", "info", "secondary", "outline", "destructive", "success", "warning", "ghost", "link"] as const

const meta = {
  title: "UI/Badge",
  component: Badge,
  args: { children: "Conto", variant: "default" },
  argTypes: {
    variant: { control: "select", options: VARIANTES },
  },
} satisfies Meta<typeof Badge>
export default meta
type Story = StoryObj<typeof meta>

export const Padrao: Story = {}
export const Secundario: Story = { args: { variant: "secondary", children: "Lido" } }
export const Primario: Story = { args: { variant: "primary", children: "Novo" } }
export const Informacao: Story = { args: { variant: "info", children: "Em revisão" } }
export const Contorno: Story = { args: { variant: "outline", children: "Rascunho" } }
export const ComIcone: Story = {
  args: {
    variant: "secondary",
    children: (
      <>
        <CheckIcon aria-hidden="true" />
        Lido
      </>
    ),
  },
}
/* asChild como link: hover em mist-200 só quando o selo é <a>. Selo tem 24px;
   num link solto, quem chama garante o alvo de 44px (A11Y-01). */
export const ComoLink: Story = {
  name: "asChild (link)",
  args: { asChild: true, children: <a href="#contos">Contos</a> },
}
export const Todos: Story = {
  render: () => (
    <div className="flex flex-wrap gap-2">
      {VARIANTES.map((v) => (
        <Badge key={v} variant={v}>
          {v}
        </Badge>
      ))}
    </div>
  ),
}
