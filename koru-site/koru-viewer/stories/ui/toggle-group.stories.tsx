import type { Meta, StoryObj } from "@storybook/nextjs-vite"
import { TextAlignCenterIcon, TextAlignLeftIcon, TextAlignRightIcon } from "@phosphor-icons/react"

import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"

/* Grupo de alternâncias, uma ou várias. Para escolha única obrigatória, use Segmented. */
const meta: Meta = {
  title: "UI/ToggleGroup",
  component: ToggleGroup,
}
export default meta
type Story = StoryObj

export const Unica: Story = {
  render: () => (
    <ToggleGroup type="single" defaultValue="esquerda" aria-label="Alinhamento">
      <ToggleGroupItem value="esquerda" aria-label="À esquerda"><TextAlignLeftIcon aria-hidden="true" /></ToggleGroupItem>
      <ToggleGroupItem value="centro" aria-label="Centralizado"><TextAlignCenterIcon aria-hidden="true" /></ToggleGroupItem>
      <ToggleGroupItem value="direita" aria-label="À direita"><TextAlignRightIcon aria-hidden="true" /></ToggleGroupItem>
    </ToggleGroup>
  ),
}

export const Multipla: Story = {
  render: () => (
    <ToggleGroup type="multiple" outlined defaultValue={["notas"]} aria-label="Exibição">
      <ToggleGroupItem value="notas">Notas</ToggleGroupItem>
      <ToggleGroupItem value="glossario">Glossário</ToggleGroupItem>
      <ToggleGroupItem value="mapa">Mapa</ToggleGroupItem>
    </ToggleGroup>
  ),
}

export const Desabilitado: Story = {
  render: () => (
    <ToggleGroup type="single" outlined defaultValue="a" aria-label="Exibição">
      <ToggleGroupItem value="a">Marcado</ToggleGroupItem>
      <ToggleGroupItem value="b" disabled>Indisponível</ToggleGroupItem>
    </ToggleGroup>
  ),
}
