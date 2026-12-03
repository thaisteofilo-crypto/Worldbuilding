import type { Meta, StoryObj } from "@storybook/nextjs-vite"
import { WarningIcon } from "@phosphor-icons/react"
import { expect, userEvent, waitFor, within } from "storybook/test"

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogBody,
  AlertDialogCancel,
  AlertDialogClose,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogHeaderRow,
  AlertDialogMedia,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import { Button } from "@/components/ui/button"

type Args = React.ComponentProps<typeof AlertDialogContent> & { defaultOpen?: boolean }

const meta = {
  title: "UI/AlertDialog",
  component: AlertDialogContent,
  args: { defaultOpen: true, size: "default" },
  argTypes: { size: { control: "inline-radio", options: ["default", "sm"] } },
  parameters: { layout: "centered" },
  render: ({ defaultOpen, ...args }: Args) => (
    <AlertDialog defaultOpen={defaultOpen}>
      <AlertDialogTrigger asChild>
        <Button variant="secundaria">Apagar conto</Button>
      </AlertDialogTrigger>
      <AlertDialogContent {...args}>
        <AlertDialogHeader>
          <AlertDialogTitle>Apagar “O teto lilás”?</AlertDialogTitle>
          <AlertDialogDescription>O conto sai do arquivo e não volta.</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Manter</AlertDialogCancel>
          <AlertDialogAction>Apagar</AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  ),
} satisfies Meta<Args>
export default meta
type Story = StoryObj<typeof meta>

/* Mesmo movimento do Dialog (scale 0.96 + opacidade, 200ms ease-out na
   entrada e 150ms na saída). Clique no véu não fecha: a decisão é explícita. */
export const Padrao: Story = {}
export const Pequeno: Story = { args: { size: "sm" } }
export const Fechado: Story = { name: "Fechado (com gatilho)", args: { defaultOpen: false } }

/* Cabeçalho em linha com ícone e X, corpo e ações lado a lado. */
export const ComMidiaEFechar: Story = {
  name: "Com ícone, corpo e X",
  render: ({ defaultOpen, ...args }: Args) => (
    <AlertDialog defaultOpen={defaultOpen}>
      <AlertDialogTrigger asChild>
        <Button variant="secundaria">Sair sem salvar</Button>
      </AlertDialogTrigger>
      <AlertDialogContent {...args}>
        <AlertDialogHeader>
          <AlertDialogHeaderRow>
            <AlertDialogMedia>
              <WarningIcon aria-hidden="true" />
            </AlertDialogMedia>
            <AlertDialogTitle>Sair sem salvar?</AlertDialogTitle>
            <AlertDialogClose />
          </AlertDialogHeaderRow>
        </AlertDialogHeader>
        <AlertDialogBody>
          <AlertDialogDescription>As mudanças do capítulo 3 ficam só neste aparelho até você salvar.</AlertDialogDescription>
        </AlertDialogBody>
        <AlertDialogFooter>
          <AlertDialogCancel>Continuar editando</AlertDialogCancel>
          <AlertDialogAction>Sair</AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  ),
}

/* A11Y-05: role=alertdialog, fundo `inert`; Esc fecha, nenhum `inert` sobra
   e o foco volta ao gatilho. */
export const AbreEFechaComEsc: Story = {
  name: "Teclado: abre, Esc fecha, foco volta",
  args: { defaultOpen: false },
  play: async ({ canvasElement }) => {
    const gatilho = within(canvasElement).getByRole("button", { name: "Apagar conto" })
    await userEvent.click(gatilho)
    const pagina = within(document.body)
    const alerta = await pagina.findByRole("alertdialog")
    await expect(alerta).toHaveAccessibleName("Apagar “O teto lilás”?")
    await waitFor(() => expect(document.querySelectorAll("[inert]").length).toBeGreaterThan(0))
    await userEvent.keyboard("{Escape}")
    await waitFor(() => expect(pagina.queryByRole("alertdialog")).toBeNull())
    await expect(document.querySelectorAll("[inert]").length).toBe(0)
    await waitFor(() => expect(document.activeElement).toBe(gatilho))
  },
}
