import type { Meta, StoryObj } from "@storybook/nextjs-vite"
import { expect, userEvent, waitFor, within } from "storybook/test"

import { Button } from "@/components/ui/button"
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet"

type Args = React.ComponentProps<typeof SheetContent> & { defaultOpen?: boolean }

const meta = {
  title: "UI/Sheet",
  component: SheetContent,
  args: { defaultOpen: true, side: "bottom", superficie: "clara", showCloseButton: true },
  argTypes: {
    side: { control: "inline-radio", options: ["bottom", "right", "left", "top"] },
    superficie: { control: "inline-radio", options: ["clara", "escura"] },
  },
  render: ({ defaultOpen, ...args }: Args) => (
    <Sheet defaultOpen={defaultOpen}>
      <SheetTrigger asChild>
        <Button variant="secundaria">Abrir sumário</Button>
      </SheetTrigger>
      <SheetContent {...args}>
        <SheetHeader>
          <SheetTitle>Sumário</SheetTitle>
          <SheetDescription>Os capítulos da história de Temiku.</SheetDescription>
        </SheetHeader>
        <ul className="flex flex-col gap-2 px-[18px] pb-6 text-ui">
          <li>I · O teto lilás</li>
          <li>II · Bomi Veh saturado</li>
          <li>III · A frequência de Oruku</li>
        </ul>
      </SheetContent>
    </Sheet>
  ),
} satisfies Meta<Args>
export default meta
type Story = StoryObj<typeof meta>

/* Entra em 300ms com a curva de gaveta e sai em 200ms ease-out pelo mesmo
   lado. Transição com @starting-style: reabrir no meio do fechamento volta
   do ponto atual. Arredonda só os cantos livres. Sob reduced-motion, fade
   de 150ms. */
export const Clara: Story = {}
export const Escura: Story = { args: { superficie: "escura" } }
export const Direita: Story = { args: { side: "right" } }
export const Esquerda: Story = { args: { side: "left" } }
export const Topo: Story = { args: { side: "top" } }
export const Fechado: Story = { name: "Fechado (com gatilho)", args: { defaultOpen: false } }

/* A11Y-05: abre pelo gatilho, o fundo fica `inert` (o véu não); Esc fecha,
   nenhum `inert` sobra e o foco volta ao gatilho. Vale para clara e escura. */
function playAbreEFecha(): Story["play"] {
  return async ({ canvasElement }) => {
    const gatilho = within(canvasElement).getByRole("button", { name: "Abrir sumário" })
    await userEvent.click(gatilho)
    const pagina = within(document.body)
    const painel = await pagina.findByRole("dialog")
    await expect(painel).toHaveAccessibleName("Sumário")
    await expect(painel).toHaveAccessibleDescription("Os capítulos da história de Temiku.")
    await waitFor(() => expect(document.querySelectorAll("[inert]").length).toBeGreaterThan(0))
    await expect(document.querySelector("[data-slot='sheet-overlay']")?.hasAttribute("inert")).toBe(false)
    await userEvent.keyboard("{Escape}")
    await waitFor(() => expect(pagina.queryByRole("dialog")).toBeNull())
    await expect(document.querySelectorAll("[inert]").length).toBe(0)
    await waitFor(() => expect(document.activeElement).toBe(gatilho))
  }
}
export const AbreEFechaComEsc: Story = {
  name: "Teclado: abre, Esc fecha, foco volta",
  args: { defaultOpen: false },
  play: playAbreEFecha(),
}
export const AbreEFechaEscura: Story = {
  name: "Teclado (escura): abre, Esc fecha, foco volta",
  args: { defaultOpen: false, superficie: "escura" },
  play: playAbreEFecha(),
}

/* SheetFooter fixa a linha de ações no fim do painel; SheetClose fecha. */
export const ComRodape: Story = {
  name: "Com rodapé de ações",
  args: { side: "right" },
  render: ({ defaultOpen, ...args }: Args) => (
    <Sheet defaultOpen={defaultOpen}>
      <SheetTrigger asChild>
        <Button variant="secundaria">Filtrar contos</Button>
      </SheetTrigger>
      <SheetContent {...args}>
        <SheetHeader>
          <SheetTitle>Filtros</SheetTitle>
          <SheetDescription>Escolha os personagens que aparecem na lista.</SheetDescription>
        </SheetHeader>
        <SheetFooter>
          <SheetClose asChild>
            <Button variant="secundaria">Cancelar</Button>
          </SheetClose>
          <SheetClose asChild>
            <Button>Aplicar</Button>
          </SheetClose>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  ),
}
