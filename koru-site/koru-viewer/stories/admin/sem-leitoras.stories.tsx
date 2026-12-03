import type { Meta, StoryObj } from "@storybook/nextjs-vite"

import { SemLeitoras } from "@/components/admin/leitoras"

const meta = {
  title: "Admin/SemLeitoras",
  component: SemLeitoras,
  args: { periodo: "7d" },
  argTypes: { periodo: { control: "inline-radio", options: ["hoje", "7d", "30d"] } },
} satisfies Meta<typeof SemLeitoras>
export default meta
type Story = StoryObj<typeof meta>

export const NoPeriodo: Story = {}
export const Hoje: Story = { args: { periodo: "hoje" } }
