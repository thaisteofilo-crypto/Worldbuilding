import type { Meta, StoryObj } from "@storybook/nextjs-vite"
import { BookOpenIcon, TrashIcon } from "@phosphor-icons/react"

import { Button } from "@/components/ui/button"
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerMenuGroup,
  DrawerMenuItem,
  DrawerMenuLabel,
  DrawerMenuSeparator,
  DrawerTitle,
  DrawerTrigger,
} from "@/components/ui/drawer"

type Args = React.ComponentProps<typeof Drawer>

const meta = {
  title: "UI/Drawer",
  component: Drawer,
  args: { defaultOpen: true, direction: "bottom" },
  argTypes: { direction: { control: "inline-radio", options: ["bottom", "top", "right", "left"] } },
  parameters: { layout: "centered" },
  render: (args: Args) => (
    <Drawer {...args}>
      <DrawerTrigger asChild>
        <Button variant="secundaria">Abrir ações</Button>
      </DrawerTrigger>
      <DrawerContent>
        <DrawerHeader>
          <DrawerTitle>Ações do conto</DrawerTitle>
          <DrawerDescription>Arraste para baixo para fechar.</DrawerDescription>
        </DrawerHeader>
        <DrawerFooter>
          <DrawerClose asChild>
            <Button variant="secundaria">Cancelar</Button>
          </DrawerClose>
          <DrawerClose asChild>
            <Button>Confirmar</Button>
          </DrawerClose>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  ),
} satisfies Meta<typeof Drawer>
export default meta
type Story = StoryObj<typeof meta>

/* Mesmo véu de areia e mesmos cantos do Sheet (24px só nos livres). O
   arrasto é do Vaul. */
export const Baixo: Story = {}
export const Direita: Story = { args: { direction: "right" } }
export const Esquerda: Story = { args: { direction: "left" } }
export const Topo: Story = { args: { direction: "top" } }
export const Fechado: Story = { name: "Fechado (com gatilho)", args: { defaultOpen: false } }

/* Menu: grupo com rótulo, item ativo, item de destaque e item desabilitado
   (fio tracejado, sem opacity). Itens de 44px em pílula. */
export const Menu: Story = {
  render: (args: Args) => (
    <Drawer {...args}>
      <DrawerTrigger asChild>
        <Button variant="secundaria">Abrir menu</Button>
      </DrawerTrigger>
      <DrawerContent>
        <DrawerHeader>
          <DrawerTitle>Menu</DrawerTitle>
          <DrawerDescription className="sr-only">Ações disponíveis para este conto.</DrawerDescription>
        </DrawerHeader>
        <DrawerMenuGroup>
          <DrawerMenuLabel>Leitura</DrawerMenuLabel>
          <DrawerMenuItem isActive>
            <BookOpenIcon aria-hidden="true" />
            <span>Continuar de onde parei</span>
          </DrawerMenuItem>
          <DrawerMenuItem disabled>
            <BookOpenIcon aria-hidden="true" />
            <span>Baixar em PDF</span>
          </DrawerMenuItem>
          <DrawerMenuSeparator />
          <DrawerMenuItem variant="destaque">
            <TrashIcon aria-hidden="true" />
            <span>Apagar conto</span>
          </DrawerMenuItem>
        </DrawerMenuGroup>
      </DrawerContent>
    </Drawer>
  ),
}
