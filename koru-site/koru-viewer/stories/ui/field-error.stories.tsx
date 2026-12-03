import type { Meta, StoryObj } from "@storybook/nextjs-vite"
import { expect, within } from "storybook/test"

import { FieldErrorMessage } from "@/components/ui/field-error"

/* A mensagem sozinha. Nos campos, Input e Textarea a ligam por
   aria-describedby (`${id}-erro`) e marcam aria-invalid: ver UI/Input. */
const meta = {
  title: "UI/FieldErrorMessage",
  component: FieldErrorMessage,
  args: { id: "erro-nome", children: "Escreva um nome para a memória." },
} satisfies Meta<typeof FieldErrorMessage>
export default meta
type Story = StoryObj<typeof meta>

export const Padrao: Story = {
  play: async ({ canvasElement }) => {
    const alerta = within(canvasElement).getByRole("alert")
    await expect(alerta).toHaveAttribute("id", "erro-nome")
  },
}
