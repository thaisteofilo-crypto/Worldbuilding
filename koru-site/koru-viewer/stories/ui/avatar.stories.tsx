import type { Meta, StoryObj } from "@storybook/nextjs-vite"

import { Avatar, AvatarBadge, AvatarFallback, AvatarGroup, AvatarGroupCount, AvatarImage } from "@/components/ui/avatar"

/* Sem imagem (ou com ela quebrada), o fallback mostra as iniciais em areia com fio de tinta. */
const meta = {
  title: "UI/Avatar",
  component: Avatar,
  argTypes: { size: { control: "inline-radio", options: ["sm", "default", "lg"] } },
  render: (args) => (
    <Avatar {...args}>
      <AvatarImage src="/imagem-que-nao-existe.png" alt="Temiku" />
      <AvatarFallback>TM</AvatarFallback>
    </Avatar>
  ),
} satisfies Meta<typeof Avatar>
export default meta
type Story = StoryObj<typeof meta>

export const Padrao: Story = {}
export const Tamanhos: Story = {
  render: () => (
    <div className="flex items-center gap-3">
      {(["sm", "default", "lg"] as const).map((size) => (
        <Avatar key={size} size={size}>
          <AvatarFallback>AM</AvatarFallback>
        </Avatar>
      ))}
    </div>
  ),
}
export const ComMarca: Story = {
  name: "Com marca de estado",
  render: () => (
    <div className="flex items-center gap-2 font-sans text-ui">
      <Avatar size="lg">
        <AvatarFallback>BK</AvatarFallback>
        <AvatarBadge />
      </Avatar>
      Lendo agora
    </div>
  ),
}
export const Grupo: Story = {
  render: () => (
    <AvatarGroup>
      {["AM", "OR", "BK"].map((n) => (
        <Avatar key={n}>
          <AvatarFallback>{n}</AvatarFallback>
        </Avatar>
      ))}
      <AvatarGroupCount>+3</AvatarGroupCount>
    </AvatarGroup>
  ),
}
