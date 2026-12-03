import type { Meta, StoryObj } from "@storybook/nextjs-vite"

import { expect, within } from "storybook/test"

import { Separator } from "@/components/ui/separator"

const meta = {
  title: "UI/Separator",
  component: Separator,
  args: { orientation: "horizontal", suave: false },
  argTypes: { orientation: { control: "inline-radio", options: ["horizontal", "vertical"] } },
  render: (args) =>
    args.orientation === "vertical" ? (
      <div className="flex h-8 items-center gap-3 text-ui">
        Oru <Separator {...args} /> Temu <Separator {...args} /> Limiar
      </div>
    ) : (
      <div className="flex max-w-md flex-col gap-3 text-ui">
        Luz Oru
        <Separator {...args} />
        Luz Temu
      </div>
    ),
} satisfies Meta<typeof Separator>
export default meta
type Story = StoryObj<typeof meta>

export const Horizontal: Story = {}
export const Suave: Story = { args: { suave: true } }
export const Vertical: Story = { args: { orientation: "vertical" } }
export const VerticalSuave: Story = { args: { orientation: "vertical", suave: true } }
/* decorative={false}: entra na árvore de acessibilidade como separador. */
export const Semantico: Story = {
  name: "Semântico (decorative=false)",
  args: { decorative: false },
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByRole("separator")).toBeInTheDocument()
  },
}
