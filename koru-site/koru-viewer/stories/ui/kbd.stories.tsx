import type { Meta, StoryObj } from "@storybook/nextjs-vite"

import { Kbd, KbdGroup } from "@/components/ui/kbd"

const meta = {
  title: "UI/Kbd",
  component: Kbd,
  args: { children: "T" },
} satisfies Meta<typeof Kbd>
export default meta
type Story = StoryObj<typeof meta>

export const Padrao: Story = {}
export const Grupo: Story = {
  render: () => (
    <p className="flex items-center gap-2 font-sans text-ui">
      Leva aos avisos:
      <KbdGroup>
        <Kbd>Alt</Kbd>
        <Kbd>T</Kbd>
      </KbdGroup>
    </p>
  ),
}
