import * as React from "react"
import type { Meta, StoryObj } from "@storybook/nextjs-vite"

import {
  Combobox,
  ComboboxChip,
  ComboboxChips,
  ComboboxChipsInput,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxGroup,
  ComboboxInput,
  ComboboxItem,
  ComboboxLabel,
  ComboboxList,
} from "@/components/ui/combobox"

/* Campo com busca (cmdk + Popover do Radix). Valores são strings. */
const meta: Meta = {
  title: "UI/Combobox",
  component: Combobox,
  decorators: [(Story) => <div className="w-80 pb-72"><Story /></div>],
}
export default meta
type Story = StoryObj

const nomes = ["Temiku", "Amara", "Oruku", "Beku", "Obaru", "Kemdi", "Orike"]

function Lista() {
  return (
    <ComboboxContent>
      <ComboboxList>
        <ComboboxEmpty>Nenhuma personagem encontrada.</ComboboxEmpty>
        <ComboboxGroup>
          <ComboboxLabel>Personagens</ComboboxLabel>
          {nomes.map((n) => (
            <ComboboxItem key={n} value={n}>{n}</ComboboxItem>
          ))}
        </ComboboxGroup>
      </ComboboxList>
    </ComboboxContent>
  )
}

export const Padrao: Story = {
  render: () => (
    <Combobox>
      <ComboboxInput placeholder="Buscar personagem" aria-label="Personagem" showClear />
      <Lista />
    </Combobox>
  ),
}

export const Aberto: Story = {
  render: () => (
    <Combobox defaultOpen defaultValue="Amara">
      <ComboboxInput placeholder="Buscar personagem" aria-label="Personagem" />
      <Lista />
    </Combobox>
  ),
}

export const Multiplo: Story = {
  render: function Render() {
    const [valores, setValores] = React.useState<string[]>(["Temiku", "Kemdi"])
    return (
      <Combobox multiple value={valores} onValueChange={setValores}>
        <ComboboxChips>
          {valores.map((v) => (
            <ComboboxChip key={v} value={v} />
          ))}
          <ComboboxChipsInput placeholder="Buscar" aria-label="Personagens" />
        </ComboboxChips>
        <Lista />
      </Combobox>
    )
  },
}

export const Desabilitado: Story = {
  render: () => (
    <Combobox disabled defaultValue="Oruku">
      <ComboboxInput aria-label="Personagem" />
      <Lista />
    </Combobox>
  ),
}

export const Erro: Story = {
  render: () => (
    <Combobox>
      <ComboboxInput placeholder="Buscar personagem" aria-label="Personagem" aria-invalid />
      <Lista />
    </Combobox>
  ),
}
