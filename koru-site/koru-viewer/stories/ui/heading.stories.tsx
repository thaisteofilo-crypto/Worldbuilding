import type { Meta, StoryObj } from "@storybook/nextjs-vite"

import { Heading, HeadingDescription, HeadingTitle } from "@/components/ui/heading"

/*
 * Título + descrição. Título em Inter Tight 300 (caixa normal, sem ponto
 * final); descrição em Hanken, ink-muted, com ponto final.
 */
const meta = {
  title: "UI/Heading",
  component: Heading,
  argTypes: {},
} satisfies Meta<typeof Heading>
export default meta
type Story = StoryObj<typeof meta>

export const Padrao: Story = {
  render: () => (
    <Heading className="max-w-md">
      <HeadingTitle>Contos de Korú</HeadingTitle>
      <HeadingDescription>Um conto por personagem, na ordem em que a memória do mundo os guardou.</HeadingDescription>
    </Heading>
  ),
}

export const Tamanhos: Story = {
  render: () => (
    <div className="flex max-w-xl flex-col gap-6">
      {(["sm", "default", "lg", "xl"] as const).map((size) => (
        <Heading key={size}>
          <HeadingTitle size={size}>Asa Temu · {size}</HeadingTitle>
          <HeadingDescription size={size === "xl" ? "lg" : size === "lg" ? "lg" : size}>
            A luz do teto chega lilás, e o Ngurui pulsa mais forte ali.
          </HeadingDescription>
        </Heading>
      ))}
    </div>
  ),
}

export const SoTitulo: Story = {
  render: () => (
    <Heading>
      <HeadingTitle>Bomi Veh</HeadingTitle>
    </Heading>
  ),
}
