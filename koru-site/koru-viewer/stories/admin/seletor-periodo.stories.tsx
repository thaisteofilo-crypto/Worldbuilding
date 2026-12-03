import type { Meta, StoryObj } from "@storybook/nextjs-vite"

import { SeletorPeriodo } from "@/components/admin/seletor-periodo"

const meta = {
  title: "Admin/SeletorPeriodo",
  component: SeletorPeriodo,
  parameters: { nextjs: { navigation: { pathname: "/admin/leitoras" } } },
  args: { periodo: "7d" },
  argTypes: { periodo: { control: "inline-radio", options: ["hoje", "7d", "30d"] } },
} satisfies Meta<typeof SeletorPeriodo>
export default meta
type Story = StoryObj<typeof meta>

export const SeteDias: Story = {}
export const Hoje: Story = { args: { periodo: "hoje" } }
export const TrintaDias: Story = { args: { periodo: "30d" } }
