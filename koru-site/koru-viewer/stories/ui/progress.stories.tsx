import type { Meta, StoryObj } from "@storybook/nextjs-vite"

import { expect, within } from "storybook/test"

import { Progress } from "@/components/ui/progress"

/* Trilho areia com fio de tinta; o avanço é a posição do preenchimento. */
const meta = {
  title: "UI/Progress",
  component: Progress,
  args: { value: 40, "aria-label": "Leitura do conto" },
  argTypes: { value: { control: { type: "range", min: 0, max: 100, step: 5 } } },
  decorators: [(Story) => <div className="w-72"><Story /></div>],
} satisfies Meta<typeof Progress>
export default meta
type Story = StoryObj<typeof meta>

export const Padrao: Story = {
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByRole("progressbar")).toHaveAttribute("aria-valuenow", "40")
  },
}
export const Vazio: Story = { args: { value: 0 } }
export const Completo: Story = { args: { value: 100 } }
