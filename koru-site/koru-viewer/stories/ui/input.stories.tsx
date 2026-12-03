import type { Meta, StoryObj } from "@storybook/nextjs-vite"
import { expect, userEvent, within } from "storybook/test"

import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

const meta = {
  title: "UI/Input",
  component: Input,
  args: { placeholder: "Buscar no Mundo", disabled: false },
  render: (args) => (
    <div className="flex max-w-sm flex-col gap-1.5">
      <Label htmlFor="campo">Nome da memória</Label>
      <Input id="campo" {...args} />
    </div>
  ),
} satisfies Meta<typeof Input>
export default meta
type Story = StoryObj<typeof meta>

const VALIDAR = (v: string) => (v.trim().length < 3 ? "Escreva pelo menos 3 letras." : null)

/* Erro (sombra marcada), fio e fundo do desabilitado trocam em 150ms ease:
   em ValidaNoBlur, sair do campo vazio acende a marca sem salto (MOV-01). */
export const Padrao: Story = {
  play: async ({ canvasElement }) => {
    const campo = within(canvasElement).getByLabelText("Nome da memória")
    await expect(campo.getBoundingClientRect().height).toBeGreaterThanOrEqual(44)
  },
}

export const Preenchido: Story = { args: { defaultValue: "Bomi Veh" } }

/* Foco por Tab: contorno de 2px de tinta, 2px de folga, no raio de 6px. */
export const Foco: Story = {
  play: async ({ canvasElement }) => {
    await userEvent.tab()
    const campo = within(canvasElement).getByLabelText("Nome da memória")
    await expect(campo).toHaveFocus()
    await expect(getComputedStyle(campo).outlineStyle).toBe("solid")
  },
}

/* Erro controlado por fora: aria-invalid e a mensagem ligada por aria-describedby. */
export const ComErro: Story = {
  args: { erro: "Escreva pelo menos 3 letras." },
  play: async ({ canvasElement }) => {
    const campo = within(canvasElement).getByLabelText("Nome da memória")
    await expect(campo).toHaveAttribute("aria-invalid", "true")
    await expect(campo).toHaveAccessibleDescription("Escreva pelo menos 3 letras.")
  },
}

/* Ao sair vazio, o erro aparece; ao corrigir, some já na tecla (sem esperar o blur). */
export const ValidaNoBlur: Story = {
  name: "Validação ao sair do campo",
  args: { validar: VALIDAR },
  play: async ({ canvasElement }) => {
    const tela = within(canvasElement)
    const campo = tela.getByLabelText("Nome da memória")
    await userEvent.click(campo)
    await userEvent.tab()
    await expect(campo).toHaveAttribute("aria-invalid", "true")
    await expect(tela.getByRole("alert")).toHaveTextContent("Escreva pelo menos 3 letras.")
    await userEvent.type(campo, "Akwu")
    await expect(campo).not.toHaveAttribute("aria-invalid")
    await expect(tela.queryByRole("alert")).toBeNull()
  },
}

export const Desabilitado: Story = {
  args: { disabled: true, defaultValue: "Akwu" },
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByLabelText("Nome da memória")).toBeDisabled()
  },
}

export const Arquivo: Story = { args: { type: "file" } }
