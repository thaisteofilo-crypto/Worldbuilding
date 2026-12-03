import type { Meta, StoryObj } from "@storybook/nextjs-vite"
import { expect, userEvent, waitFor, within } from "storybook/test"

import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogBody,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"

const meta = {
  title: "UI/Dialog",
  component: Dialog,
  args: { defaultOpen: true },
  parameters: { layout: "centered" },
  render: (args) => (
    <Dialog {...args}>
      <DialogTrigger asChild>
        <Button variant="secundaria">Apagar rascunho</Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Apagar “A dissolução de Amara”?</DialogTitle>
          <DialogDescription>O rascunho some do arquivo. Isso não volta.</DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <DialogClose asChild>
            <Button variant="secundaria">Manter</Button>
          </DialogClose>
          <DialogClose asChild>
            <Button>Apagar</Button>
          </DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  ),
} satisfies Meta<typeof Dialog>
export default meta
type Story = StoryObj<typeof meta>

/* Chega de scale(0.96) + opacidade em 200ms ease-out e sai em 150ms pelo
   mesmo caminho. Transição (não keyframe): fechar no meio reverte do ponto
   atual. O X é círculo com retorno ao toque. */
export const Aberto: Story = {}
export const Fechado: Story = { name: "Fechado (com gatilho)", args: { defaultOpen: false } }

/* A11Y-05: abre pelo gatilho, o fundo fica `inert`; Esc fecha, nenhum
   `inert` sobra e o foco volta ao gatilho. */
export const AbreEFechaComEsc: Story = {
  name: "Teclado: abre, Esc fecha, foco volta",
  args: { defaultOpen: false },
  play: async ({ canvasElement }) => {
    const gatilho = within(canvasElement).getByRole("button", { name: "Apagar rascunho" })
    await userEvent.click(gatilho)
    const pagina = within(document.body)
    const dialogo = await pagina.findByRole("dialog")
    await expect(dialogo).toHaveAccessibleName("Apagar “A dissolução de Amara”?")
    await expect(dialogo).toHaveAccessibleDescription("O rascunho some do arquivo. Isso não volta.")
    await waitFor(() => expect(document.querySelectorAll("[inert]").length).toBeGreaterThan(0))
    await userEvent.keyboard("{Escape}")
    await waitFor(() => expect(pagina.queryByRole("dialog")).toBeNull())
    await expect(document.querySelectorAll("[inert]").length).toBe(0)
    await waitFor(() => expect(document.activeElement).toBe(gatilho))
  },
}

/* DialogBody rola sozinho quando o texto passa de 85% da altura da tela; o
   DialogFooter com `showCloseButton` acrescenta o botão Fechar. */
export const ComCorpoRolavel: Story = {
  name: "Corpo rolável com Fechar",
  render: (args) => (
    <Dialog {...args}>
      <DialogTrigger asChild>
        <Button variant="secundaria">Ler nota</Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Nota sobre o Bomi Veh</DialogTitle>
          <DialogDescription>Cinco estados, um só ciclo.</DialogDescription>
        </DialogHeader>
        <DialogBody>
          {Array.from({ length: 12 }, (_, i) => (
            <p key={i}>
              O estado vivo processa memória em lilás. O solidificado é denso e escuro, e os Onkweri são este estado.
            </p>
          ))}
        </DialogBody>
        <DialogFooter showCloseButton />
      </DialogContent>
    </Dialog>
  ),
}
