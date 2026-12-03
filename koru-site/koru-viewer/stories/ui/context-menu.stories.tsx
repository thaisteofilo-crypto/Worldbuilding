import type { Meta, StoryObj } from "@storybook/nextjs-vite"
import { userEvent, waitFor, within, expect } from "storybook/test"

import {
  ContextMenu,
  ContextMenuCheckboxItem,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuSeparator,
  ContextMenuShortcut,
  ContextMenuTrigger,
} from "@/components/ui/context-menu"

const meta = {
  title: "UI/ContextMenu",
  component: ContextMenu,
  parameters: { layout: "centered" },
  render: (args) => (
    <ContextMenu {...args}>
      <ContextMenuTrigger className="flex h-40 w-72 items-center justify-center rounded-md border border-dashed border-ink text-ui">
        Clique com o botão direito
      </ContextMenuTrigger>
      <ContextMenuContent className="w-56">
        <ContextMenuItem>
          Copiar trecho <ContextMenuShortcut>Ctrl C</ContextMenuShortcut>
        </ContextMenuItem>
        <ContextMenuItem disabled>Colar</ContextMenuItem>
        <ContextMenuCheckboxItem checked>Mostrar notas</ContextMenuCheckboxItem>
        <ContextMenuSeparator />
        <ContextMenuItem variant="destructive">Apagar</ContextMenuItem>
      </ContextMenuContent>
    </ContextMenu>
  ),
} satisfies Meta<typeof ContextMenu>
export default meta
type Story = StoryObj<typeof meta>

export const Fechado: Story = {}
export const Aberto: Story = {
  play: async ({ canvasElement }) => {
    await userEvent.pointer({
      keys: "[MouseRight]",
      target: within(canvasElement).getByText("Clique com o botão direito"),
    })
    await waitFor(() => expect(within(document.body).getByRole("menu")).toBeInTheDocument())
  },
}
