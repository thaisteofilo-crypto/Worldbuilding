import type { Meta, StoryObj } from "@storybook/nextjs-vite"
import { expect, userEvent, within } from "storybook/test"

import { Label } from "@/components/ui/label"

/*
 * Rótulo visível, 16px, sempre ligado ao campo por htmlFor (A11Y-09).
 * O campo aqui é um <input> simples só para mostrar a associação.
 */
const meta = {
  title: "UI/Label",
  component: Label,
  args: { children: "Nome da memória", htmlFor: "memoria" },
  render: (args) => (
    <div className="flex max-w-sm flex-col gap-2">
      <Label {...args} />
      <input
        id="memoria"
        className="h-11 rounded-sm border border-ink bg-paper px-3 text-ui"
        defaultValue="O azul que ficou"
      />
    </div>
  ),
} satisfies Meta<typeof Label>
export default meta
type Story = StoryObj<typeof meta>

/* Clicar no rótulo foca o campo. */
export const Padrao: Story = {
  play: async ({ canvasElement }) => {
    const tela = within(canvasElement)
    await userEvent.click(tela.getByText("Nome da memória"))
    await expect(tela.getByLabelText("Nome da memória")).toHaveFocus()
  },
}
/* Campo desabilitado antes do rótulo (peer): o rótulo só troca o cursor, sem opacidade. */
export const CampoDesabilitado: Story = {
  name: "Campo desabilitado (peer)",
  render: (args) => (
    <div className="flex max-w-sm flex-col-reverse gap-2">
      <input
        id="memoria"
        disabled
        className="peer h-11 rounded-sm border border-dashed border-ink bg-mist-100 px-3 text-ui"
        defaultValue="Bomi Veh solidificado"
      />
      <Label {...args} />
    </div>
  ),
}
