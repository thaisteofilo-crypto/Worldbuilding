import type { Meta, StoryObj } from "@storybook/nextjs-vite"

import { HoverCard, HoverCardContent, HoverCardTrigger } from "@/components/ui/hover-card"

const meta = {
  title: "UI/HoverCard",
  component: HoverCard,
  parameters: { layout: "centered" },
  render: (args) => (
    <div className="flex min-h-48 items-start">
      <HoverCard {...args}>
        <HoverCardTrigger asChild>
          <a href="#temiku" className="inline-flex min-h-11 items-center text-ui underline underline-offset-4">
            Temiku
          </a>
        </HoverCardTrigger>
        <HoverCardContent>
          <p className="font-display text-obra font-light">Temiku</p>
          <p className="mt-1 text-ui text-ink-muted">Emergiu de um evento, não de um lugar.</p>
        </HoverCardContent>
      </HoverCard>
    </div>
  ),
} satisfies Meta<typeof HoverCard>
export default meta
type Story = StoryObj<typeof meta>

export const Fechado: Story = {}
export const Aberto: Story = { args: { defaultOpen: true } }
