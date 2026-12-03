import type { Meta, StoryObj } from "@storybook/nextjs-vite"

import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Label } from "@/components/ui/label"

/* Escolha única; marcado em mist-200 com fio interno, alvo de 44px. */
const meta = {
  title: "UI/RadioGroup",
  component: RadioGroup,
} satisfies Meta<typeof RadioGroup>
export default meta
type Story = StoryObj<typeof meta>

function Opcao({ valor, rotulo, ...props }: { valor: string; rotulo: string } & Omit<React.ComponentProps<typeof RadioGroupItem>, "value">) {
  return (
    <div className="flex min-h-11 items-center gap-3">
      <RadioGroupItem id={`rg-${valor}`} value={valor} {...props} />
      <Label htmlFor={`rg-${valor}`}>{rotulo}</Label>
    </div>
  )
}

export const Padrao: Story = {
  render: () => (
    <RadioGroup defaultValue="claro" aria-label="Tamanho da letra">
      <Opcao valor="pequeno" rotulo="Letra pequena" />
      <Opcao valor="claro" rotulo="Letra média" />
      <Opcao valor="grande" rotulo="Letra grande" />
    </RadioGroup>
  ),
}

export const Tamanhos: Story = {
  render: () => (
    <RadioGroup defaultValue="b" aria-label="Tamanhos" className="flex gap-6">
      <RadioGroupItem value="a" size="sm" aria-label="Pequeno" />
      <RadioGroupItem value="b" aria-label="Médio" />
      <RadioGroupItem value="c" size="lg" aria-label="Grande" />
    </RadioGroup>
  ),
}

export const Desabilitado: Story = {
  render: () => (
    <RadioGroup defaultValue="a" aria-label="Opções">
      <Opcao valor="a" rotulo="Opção marcada" disabled />
      <Opcao valor="b" rotulo="Opção indisponível" disabled />
    </RadioGroup>
  ),
}

export const Erro: Story = {
  render: () => (
    <RadioGroup aria-label="Opções">
      <Opcao valor="a" rotulo="Primeira opção" aria-invalid />
      <Opcao valor="b" rotulo="Segunda opção" aria-invalid />
    </RadioGroup>
  ),
}
