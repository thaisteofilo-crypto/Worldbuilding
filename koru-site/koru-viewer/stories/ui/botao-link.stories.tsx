import type { Meta, StoryObj } from "@storybook/nextjs-vite"

import { BotaoLink } from "@/components/ui/botao-link"

/* Link com a aparência das 3 variantes de botão, seguro para Server Components. */
const meta = {
  title: "UI/BotaoLink",
  component: BotaoLink,
  args: { href: "/mundo", children: "Começar pela Bíblia" },
} satisfies Meta<typeof BotaoLink>
export default meta
type Story = StoryObj<typeof meta>

export const Primaria: Story = {}
export const Secundaria: Story = { args: { variant: "secundaria", children: "Ler o primeiro conto" } }
