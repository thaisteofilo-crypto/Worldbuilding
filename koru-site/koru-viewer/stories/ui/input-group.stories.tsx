import type { Meta, StoryObj } from "@storybook/nextjs-vite"
import { MagnifyingGlassIcon } from "@phosphor-icons/react"

import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
  InputGroupText,
  InputGroupTextarea,
} from "@/components/ui/input-group"

/* Controle com addons de ícone, texto ou botão. O foco por teclado desenha o contorno no contêiner. */
const meta = {
  title: "UI/InputGroup",
  component: InputGroup,
  decorators: [(Story) => <div className="max-w-sm"><Story /></div>],
} satisfies Meta<typeof InputGroup>
export default meta
type Story = StoryObj<typeof meta>

export const ComIcone: Story = {
  render: (args) => (
    <InputGroup {...args}>
      <InputGroupAddon>
        <MagnifyingGlassIcon aria-hidden="true" />
      </InputGroupAddon>
      <InputGroupInput aria-label="Buscar no Mundo" placeholder="Buscar no Mundo" />
    </InputGroup>
  ),
}

export const ComBotao: Story = {
  render: (args) => (
    <InputGroup {...args}>
      <InputGroupInput aria-label="Seu e-mail" type="email" placeholder="seu@email.com" />
      <InputGroupAddon align="inline-end">
        <InputGroupButton>Assinar</InputGroupButton>
      </InputGroupAddon>
    </InputGroup>
  ),
}

export const ComTexto: Story = {
  render: (args) => (
    <InputGroup {...args}>
      <InputGroupAddon>
        <InputGroupText>korú.com/</InputGroupText>
      </InputGroupAddon>
      <InputGroupInput aria-label="Endereço da memória" placeholder="temiku" />
    </InputGroup>
  ),
}

export const Compacto: Story = {
  args: { size: "compacto" },
  render: (args) => (
    <InputGroup {...args}>
      <InputGroupAddon>
        <MagnifyingGlassIcon aria-hidden="true" />
      </InputGroupAddon>
      <InputGroupInput aria-label="Buscar" placeholder="Buscar" />
    </InputGroup>
  ),
}

export const ComTextarea: Story = {
  render: (args) => (
    <InputGroup {...args}>
      <InputGroupTextarea aria-label="Sua pergunta" placeholder="Pergunte ao mundo" />
      <InputGroupAddon align="block-end">
        <InputGroupText>0 de 280</InputGroupText>
        <InputGroupButton className="ml-auto">Enviar</InputGroupButton>
      </InputGroupAddon>
    </InputGroup>
  ),
}

export const ComErro: Story = {
  render: (args) => (
    <InputGroup {...args}>
      <InputGroupInput aria-label="Seu e-mail" aria-invalid="true" defaultValue="temiku@" />
    </InputGroup>
  ),
}

export const Desabilitado: Story = {
  render: (args) => (
    <InputGroup {...args}>
      <InputGroupAddon>
        <InputGroupText>korú.com/</InputGroupText>
      </InputGroupAddon>
      <InputGroupInput aria-label="Endereço da memória" disabled defaultValue="temiku" />
    </InputGroup>
  ),
}
