import type { Meta, StoryObj } from "@storybook/nextjs-vite"
import { BookOpenIcon } from "@phosphor-icons/react"

import { Button } from "@/components/ui/button"
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty"

/* Partes do estado vazio. Para lista com a ilustração do Korú, veja UI/EstadoVazio. */
const meta = {
  title: "UI/Empty",
  component: Empty,
} satisfies Meta<typeof Empty>
export default meta
type Story = StoryObj<typeof meta>

export const Padrao: Story = {
  render: (args) => (
    <Empty {...args}>
      <EmptyHeader>
        <EmptyMedia contained>
          <BookOpenIcon aria-hidden="true" />
        </EmptyMedia>
        <EmptyTitle>Nenhum conto lido ainda</EmptyTitle>
        <EmptyDescription>O Akwu espera por você.</EmptyDescription>
      </EmptyHeader>
      <EmptyContent>
        <Button>Começar por Amara</Button>
      </EmptyContent>
    </Empty>
  ),
}
export const SoTexto: Story = {
  name: "Só texto",
  render: (args) => (
    <Empty {...args}>
      <EmptyHeader>
        <EmptyTitle>Nada por aqui</EmptyTitle>
        <EmptyDescription>Volte quando houver novidades.</EmptyDescription>
      </EmptyHeader>
    </Empty>
  ),
}
