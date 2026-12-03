import { useState } from "react"
import type { Meta, StoryObj } from "@storybook/nextjs-vite"

import { Tag } from "@/components/ui/tag"

/* Etiqueta em pílula areia. Hover só quando é link ou botão; desabilitada tem borda tracejada. */
function ListaRemovivel() {
  const [itens, setItens] = useState(["Amara", "Temiku", "Beku"])
  return (
    <div className="flex flex-wrap gap-2">
      {itens.map((n) => (
        <Tag key={n} onDismiss={() => setItens((l) => l.filter((x) => x !== n))} rotuloRemover={`Remover ${n}`}>
          {n}
        </Tag>
      ))}
    </div>
  )
}

const meta = {
  title: "UI/Tag",
  component: Tag,
  args: { children: "Azuri" },
  argTypes: { size: { control: "inline-radio", options: ["default", "sm"] } },
} satisfies Meta<typeof Tag>
export default meta
type Story = StoryObj<typeof meta>

export const Padrao: Story = {}
export const Pequena: Story = { args: { size: "sm" } }
export const ComoLink: Story = {
  name: "asChild (link)",
  args: { asChild: true, children: <a href="#onkweri">Onkweri</a> },
}
export const Desabilitada: Story = { args: { disabled: true, children: "Oruku", onDismiss: () => {} } }
export const Removivel: Story = {
  name: "Removível",
  render: () => <ListaRemovivel />,
}
