import type { Meta, StoryObj } from "@storybook/nextjs-vite"
import { expect, userEvent, within } from "storybook/test"

import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"

const meta = {
  title: "UI/Textarea",
  component: Textarea,
  args: { placeholder: "Pergunte ao mundo sobre o Akwu", disabled: false },
  render: (args) => (
    <div className="flex max-w-md flex-col gap-1.5">
      <Label htmlFor="pergunta">Sua pergunta</Label>
      <Textarea id="pergunta" {...args} />
    </div>
  ),
} satisfies Meta<typeof Textarea>
export default meta
type Story = StoryObj<typeof meta>

/* Erro, fio e desabilitado trocam em 150ms ease, como o Input (MOV-01). */
export const Padrao: Story = {}

export const Foco: Story = {
  play: async ({ canvasElement }) => {
    await userEvent.tab()
    await expect(within(canvasElement).getByLabelText("Sua pergunta")).toHaveFocus()
  },
}

export const ComErro: Story = {
  args: { erro: "A pergunta está vazia." },
  play: async ({ canvasElement }) => {
    const campo = within(canvasElement).getByLabelText("Sua pergunta")
    await expect(campo).toHaveAttribute("aria-invalid", "true")
    await expect(campo).toHaveAccessibleDescription("A pergunta está vazia.")
  },
}

export const ValidaNoBlur: Story = {
  name: "Validação ao sair do campo",
  args: { validar: (v: string) => (v.trim() ? null : "A pergunta está vazia.") },
  play: async ({ canvasElement }) => {
    const tela = within(canvasElement)
    const campo = tela.getByLabelText("Sua pergunta")
    await userEvent.click(campo)
    await userEvent.tab()
    await expect(campo).toHaveAccessibleDescription("A pergunta está vazia.")
    await userEvent.type(campo, "De onde vem a luz?")
    await expect(tela.queryByRole("alert")).toBeNull()
  },
}

export const Desabilitado: Story = { args: { disabled: true, defaultValue: "Perguntas pausadas." } }
