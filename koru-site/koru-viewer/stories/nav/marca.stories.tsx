import type { Meta, StoryObj } from "@storybook/nextjs-vite"

import { Marca } from "@/components/nav/marca"

const meta = {
  title: "Nav/Marca",
  component: Marca,
  args: { atual: false },
} satisfies Meta<typeof Marca>
export default meta
type Story = StoryObj<typeof meta>

export const Padrao: Story = {}
export const Atual: Story = { args: { atual: true } }
