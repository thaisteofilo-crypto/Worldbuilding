import type { Meta, StoryObj } from "@storybook/nextjs-vite"

import { Select, SelectContent, SelectGroup, SelectItem, SelectLabel, SelectSeparator, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Label } from "@/components/ui/label"

/* Lista de escolha em pílula; opção marcada em mist-200 com fio interno (como o segmentado). */
const meta: Meta = {
  title: "UI/Select",
  component: Select,
  decorators: [(Story) => <div className="w-72 pb-64"><Story /></div>],
}
export default meta
type Story = StoryObj

function Opcoes() {
  return (
    <SelectContent>
      <SelectGroup>
        <SelectLabel>Personagens</SelectLabel>
        <SelectItem value="temiku">Temiku</SelectItem>
        <SelectItem value="amara">Amara</SelectItem>
        <SelectItem value="kemdi">Kemdi</SelectItem>
      </SelectGroup>
      <SelectSeparator />
      <SelectItem value="orike" disabled>Orike</SelectItem>
    </SelectContent>
  )
}

export const Padrao: Story = {
  render: () => (
    <div className="grid gap-2">
      <Label htmlFor="sel-personagem">Personagem</Label>
      <Select>
        <SelectTrigger id="sel-personagem"><SelectValue placeholder="Escolha uma personagem" /></SelectTrigger>
        <Opcoes />
      </Select>
    </div>
  ),
}

export const Aberto: Story = {
  render: () => (
    <Select defaultOpen defaultValue="amara">
      <SelectTrigger aria-label="Personagem"><SelectValue /></SelectTrigger>
      <Opcoes />
    </Select>
  ),
}

export const Pilula: Story = {
  render: () => (
    <Select defaultValue="temiku">
      <SelectTrigger variant="pill" size="sm" aria-label="Personagem"><SelectValue /></SelectTrigger>
      <Opcoes />
    </Select>
  ),
}

export const Desabilitado: Story = {
  render: () => (
    <Select disabled>
      <SelectTrigger aria-label="Personagem"><SelectValue placeholder="Indisponível" /></SelectTrigger>
      <Opcoes />
    </Select>
  ),
}

export const Erro: Story = {
  render: () => (
    <Select>
      <SelectTrigger aria-label="Personagem" aria-invalid><SelectValue placeholder="Escolha uma personagem" /></SelectTrigger>
      <Opcoes />
    </Select>
  ),
}
