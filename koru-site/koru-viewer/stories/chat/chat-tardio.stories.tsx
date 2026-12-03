import type { Meta, StoryObj } from "@storybook/nextjs-vite"

import { ChatTardio } from "@/components/chat/chat-tardio"

/* Gatilho leve: baixa o ChatLeitura na intenção e o abre no clique. */
const meta = {
  title: "Chat/ChatTardio",
  component: ChatTardio,
  args: { slug: "contos/temiku", titulo: "Temiku · Conto de Origem", secao: "contos" },
} satisfies Meta<typeof ChatTardio>
export default meta
type Story = StoryObj<typeof meta>

export const Padrao: Story = {}
