import type { Meta, StoryObj } from "@storybook/nextjs-vite"
import { CaretDownIcon } from "@phosphor-icons/react"

import { Button } from "@/components/ui/button"
import { ButtonGroup, ButtonGroupSeparator, ButtonGroupText } from "@/components/ui/button-group"

/* Botões relacionados num conjunto: só as pontas ficam redondas e o fio é compartilhado. */
const meta = {
  title: "UI/ButtonGroup",
  component: ButtonGroup,
  args: { "aria-label": "Navegar entre capítulos" },
} satisfies Meta<typeof ButtonGroup>
export default meta
type Story = StoryObj<typeof meta>

export const Horizontal: Story = {
  render: (args) => (
    <ButtonGroup {...args}>
      <Button variant="secundaria">Anterior</Button>
      <Button variant="secundaria">Capítulo 3</Button>
      <Button variant="secundaria">Próximo</Button>
    </ButtonGroup>
  ),
}

export const Vertical: Story = {
  args: { orientation: "vertical", "aria-label": "Ações da memória" },
  render: (args) => (
    <ButtonGroup {...args}>
      <Button variant="secundaria">Ouvir</Button>
      <Button variant="secundaria">Salvar</Button>
      <Button variant="secundaria">Compartilhar</Button>
    </ButtonGroup>
  ),
}

export const ComTextoESeparador: Story = {
  render: (args) => (
    <ButtonGroup {...args} aria-label="Ordenar memórias">
      <ButtonGroupText>Ordenar por</ButtonGroupText>
      <Button variant="secundaria">Data</Button>
      <ButtonGroupSeparator />
      <Button variant="secundaria" size="icone" aria-label="Mais opções">
        <CaretDownIcon weight="bold" />
      </Button>
    </ButtonGroup>
  ),
}

export const Desabilitado: Story = {
  render: (args) => (
    <ButtonGroup {...args}>
      <Button variant="secundaria">Anterior</Button>
      <Button variant="secundaria" disabled>
        Próximo
      </Button>
    </ButtonGroup>
  ),
}
