import type { Meta, StoryObj } from "@storybook/nextjs-vite"
import { BellIcon, MagnifyingGlassIcon } from "@phosphor-icons/react"

import { Button } from "@/components/ui/button"
import { Topbar, TopbarActions, TopbarBreadcrumb } from "@/components/ui/topbar"

/*
 * Barra superior: trilha só a partir de md; no celular ficam as ações, à
 * direita. As ações são do app (botões de 44px).
 */
const meta = {
  title: "UI/Topbar",
  component: Topbar,
  parameters: { layout: "fullscreen" },
  render: (args) => (
    <Topbar {...args}>
      <TopbarBreadcrumb>Mundo · Personagens · Temiku</TopbarBreadcrumb>
      <TopbarActions>
        <Button variant="secundaria" size="icone" aria-label="Buscar">
          <MagnifyingGlassIcon aria-hidden="true" />
        </Button>
        <Button variant="secundaria" size="icone" aria-label="Notificações">
          <BellIcon aria-hidden="true" />
        </Button>
      </TopbarActions>
    </Topbar>
  ),
} satisfies Meta<typeof Topbar>
export default meta
type Story = StoryObj<typeof meta>

export const Padrao: Story = {}

export const SoAcoes: Story = {
  render: (args) => (
    <Topbar {...args}>
      <TopbarActions>
        <Button variant="secundaria" size="icone" aria-label="Buscar">
          <MagnifyingGlassIcon aria-hidden="true" />
        </Button>
      </TopbarActions>
    </Topbar>
  ),
}
