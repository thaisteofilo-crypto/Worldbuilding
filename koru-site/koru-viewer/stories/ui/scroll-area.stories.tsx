import type { Meta, StoryObj } from "@storybook/nextjs-vite"

import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area"

const luzes = ["Oru", "Temu", "Luz Limiar", "Bomi Veh vivo", "Bomi Veh solidificado", "Bomi Veh preto", "Jobi-Koro", "Azul-frio"]

const meta = {
  title: "UI/ScrollArea",
  component: ScrollArea,
  parameters: { layout: "centered" },
  render: () => (
    <ScrollArea className="h-48 w-64 rounded-md border border-mist-200">
      <ul className="p-4 text-ui">
        {luzes.concat(luzes).map((nome, i) => (
          <li key={i} className="border-b border-mist-200 py-2 last:border-b-0">
            {nome}
          </li>
        ))}
      </ul>
    </ScrollArea>
  ),
} satisfies Meta<typeof ScrollArea>
export default meta
type Story = StoryObj<typeof meta>

export const Vertical: Story = {}
export const Horizontal: Story = {
  render: () => (
    <ScrollArea className="w-64 rounded-md border border-mist-200">
      <div className="flex w-max gap-2 p-4 text-ui">
        {luzes.map((nome) => (
          <span key={nome} className="rounded-full border border-ink bg-mist-100 px-4 py-2 whitespace-nowrap">
            {nome}
          </span>
        ))}
      </div>
      <ScrollBar orientation="horizontal" />
    </ScrollArea>
  ),
}
