import type { Meta, StoryObj } from "@storybook/nextjs-vite"

import { Button } from "@/components/ui/button"
import { Tooltip, TooltipContent, TooltipProvider, TooltipShortcut, TooltipTrigger } from "@/components/ui/tooltip"

const meta = {
  title: "UI/Tooltip",
  component: Tooltip,
  parameters: { layout: "centered" },
  decorators: [
    (Story) => (
      <TooltipProvider>
        <div className="flex min-h-32 items-end">
          <Story />
        </div>
      </TooltipProvider>
    ),
  ],
  render: (args) => (
    <Tooltip {...args}>
      <TooltipTrigger asChild>
        <Button variant="secundaria">Salvar rascunho</Button>
      </TooltipTrigger>
      <TooltipContent>Guarda o texto no arquivo</TooltipContent>
    </Tooltip>
  ),
} satisfies Meta<typeof Tooltip>
export default meta
type Story = StoryObj<typeof meta>

export const Aberto: Story = { args: { defaultOpen: true } }
export const ComAtalho: Story = {
  args: { defaultOpen: true },
  render: (args) => (
    <Tooltip {...args}>
      <TooltipTrigger asChild>
        <Button variant="secundaria">Buscar</Button>
      </TooltipTrigger>
      <TooltipContent>
        Abrir a busca <TooltipShortcut>Ctrl K</TooltipShortcut>
      </TooltipContent>
    </Tooltip>
  ),
}
