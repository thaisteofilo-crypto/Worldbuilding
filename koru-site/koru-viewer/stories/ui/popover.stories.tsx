import type { Meta, StoryObj } from "@storybook/nextjs-vite"

import { Button } from "@/components/ui/button"
import {
  Popover,
  PopoverContent,
  PopoverDescription,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
} from "@/components/ui/popover"

const meta = {
  title: "UI/Popover",
  component: Popover,
  parameters: { layout: "centered" },
  render: (args) => (
    <div className="flex min-h-48 items-start">
      <Popover {...args}>
        <PopoverTrigger asChild>
          <Button variant="secundaria">Sobre a luz Oru</Button>
        </PopoverTrigger>
        <PopoverContent>
          <PopoverHeader>
            <PopoverTitle>Luz Oru</PopoverTitle>
            <PopoverDescription>Vem do teto do Akwu e os Ariku a distribuem pelas laterais.</PopoverDescription>
          </PopoverHeader>
        </PopoverContent>
      </Popover>
    </div>
  ),
} satisfies Meta<typeof Popover>
export default meta
type Story = StoryObj<typeof meta>

export const Fechado: Story = {}
export const Aberto: Story = { args: { defaultOpen: true } }
