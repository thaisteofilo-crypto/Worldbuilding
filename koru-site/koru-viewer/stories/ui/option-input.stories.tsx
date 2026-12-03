import type { Meta, StoryObj } from "@storybook/nextjs-vite"
import * as React from "react"

import { OptionGroup, OptionInput } from "@/components/ui/option-input"

/* Opções com selo, em escolha única ou múltipla. A marcada ganha fundo areia escuro e fio interno. */
const meta = {
  title: "UI/OptionInput",
  component: OptionGroup,
  decorators: [(Story) => <div className="max-w-sm"><Story /></div>],
} satisfies Meta<typeof OptionGroup>
export default meta
type Story = StoryObj<typeof meta>

function Unica({ compacto = false }: { compacto?: boolean }) {
  const [valor, setValor] = React.useState("b")
  const size = compacto ? "compacto" : "padrao"
  return (
    <OptionGroup aria-label="Quem guarda a memória de Temiku" value={valor} onValueChange={setValor}>
      <OptionInput option="A" value="a" size={size}>Amara</OptionInput>
      <OptionInput option="B" value="b" size={size}>Oruku</OptionInput>
      <OptionInput option="C" value="c" size={size} disabled>Beku</OptionInput>
    </OptionGroup>
  )
}

export const EscolhaUnica: Story = { render: () => <Unica /> }
export const Compacta: Story = { render: () => <Unica compacto /> }

export const EscolhaMultipla: Story = {
  render: function Multipla() {
    const [valores, setValores] = React.useState<string[]>(["a", "c"])
    const alternar = (v: string) => setValores((atual) => (atual.includes(v) ? atual.filter((x) => x !== v) : [...atual, v]))
    return (
      <OptionGroup multiple aria-label="Memórias para ouvir" value={valores} onValueChange={alternar}>
        <OptionInput option="A" value="a">Amara</OptionInput>
        <OptionInput option="B" value="b">Oruku</OptionInput>
        <OptionInput option="C" value="c">Beku</OptionInput>
      </OptionGroup>
    )
  },
}
