import type { Meta, StoryObj } from "@storybook/nextjs-vite"

import { AspectRatio } from "@/components/ui/aspect-ratio"

/* Guarda a proporção antes da imagem chegar (IDV-06). */
const meta = {
  title: "UI/AspectRatio",
  component: AspectRatio,
  args: { ratio: 16 / 9 },
  argTypes: { ratio: { control: { type: "number", step: 0.1 } } },
  render: (args) => (
    <div className="w-80">
      <AspectRatio {...args}>
        <div className="flex size-full items-center justify-center rounded-md bg-mist-100 font-sans text-ui text-ink">
          Imagem a caminho
        </div>
      </AspectRatio>
    </div>
  ),
} satisfies Meta<typeof AspectRatio>
export default meta
type Story = StoryObj<typeof meta>

export const Larga: Story = {}
export const Quadrada: Story = { args: { ratio: 1 } }
export const Retrato: Story = { args: { ratio: 3 / 4 } }
