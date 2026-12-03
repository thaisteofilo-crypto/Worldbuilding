import type { Meta, StoryObj } from "@storybook/nextjs-vite"
import * as React from "react"
import { expect, userEvent, within } from "storybook/test"

import { Segmented } from "@/components/ui/segmented"

const PERIODOS = [
  { value: "hoje", label: "Hoje" },
  { value: "7d", label: "7 dias" },
  { value: "30d", label: "30 dias" },
] as const

const meta = {
  title: "UI/Segmented",
  component: Segmented,
  args: {
    label: "Período",
    options: PERIODOS,
    value: "7d",
    onValueChange: () => {},
    mostrarRotulo: false,
  },
  render: function Render(args) {
    const [valor, setValor] = React.useState(args.value)
    return <Segmented {...args} value={valor} onValueChange={setValor} />
  },
} satisfies Meta<typeof Segmented>
export default meta
type Story = StoryObj<typeof meta>

/* A opção marcada ganha fundo mist-200 e fio de 2px (borda + token shadow-marcado); o peso
   não muda, então a largura dos vizinhos não pula (IDV-07). Fundo e fio em
   150ms; o toque encolhe para 0.97. */
export const Padrao: Story = {}
export const ComRotulo: Story = { args: { mostrarRotulo: true } }
export const Obras: Story = {
  args: {
    label: "Obra",
    mostrarRotulo: true,
    value: "contos",
    options: [
      { value: "livro", label: "Livro" },
      { value: "contos", label: "Contos" },
      { value: "biblia", label: "Bíblia" },
    ],
  },
}
/* Hover forçado na opção não marcada (só com mouse no site). */
export const Hover: Story = {
  name: "Hover (forçado)",
  play: async ({ canvasElement }) => {
    within(canvasElement).getByRole("radio", { name: "Hoje" }).classList.add("bg-mist-200")
  },
}
/* Valor fora da lista: a primeira opção fica no Tab, o grupo não some do teclado. */
export const SemValorMarcado: Story = {
  name: "Sem opção marcada",
  args: { value: "ano" as never },
  play: async ({ canvasElement }) => {
    await userEvent.tab()
    await expect(within(canvasElement).getByRole("radio", { name: "Hoje" })).toHaveFocus()
  },
}
/* Teclado (A11Y-04): Tab entra no marcado; setas mudam a escolha e o foco. */
export const Teclado: Story = {
  name: "Teclado (play)",
  play: async ({ canvasElement }) => {
    const tela = within(canvasElement)
    await userEvent.tab()
    await expect(tela.getByRole("radio", { name: "7 dias" })).toHaveFocus()
    await userEvent.keyboard("{ArrowRight}")
    const trinta = tela.getByRole("radio", { name: "30 dias" })
    await expect(trinta).toHaveFocus()
    await expect(trinta).toHaveAttribute("aria-checked", "true")
    await userEvent.keyboard("{ArrowRight}")
    await expect(tela.getByRole("radio", { name: "Hoje" })).toHaveAttribute("aria-checked", "true")
  },
}
