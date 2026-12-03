import type { Meta, StoryObj } from "@storybook/nextjs-vite"

import { BotoesSalto } from "@/components/audio/player-sumario"
import { audioPausado } from "./_audio"

/* −15 s e +15 s. */
const meta = {
  title: "Audio/BotoesSalto",
  component: BotoesSalto,
  loaders: [async () => audioPausado()],
  decorators: [
    (Story) => (
      <div className="flex gap-2">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof BotoesSalto>
export default meta
type Story = StoryObj<typeof meta>

export const Padrao: Story = {}
