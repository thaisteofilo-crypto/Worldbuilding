import type { Meta, StoryObj } from "@storybook/nextjs-vite"

import {
  Menubar,
  MenubarCheckboxItem,
  MenubarContent,
  MenubarItem,
  MenubarMenu,
  MenubarSeparator,
  MenubarShortcut,
  MenubarTrigger,
} from "@/components/ui/menubar"

const meta = {
  title: "UI/Menubar",
  component: Menubar,
  parameters: { layout: "centered" },
  render: (args) => (
    <div className="min-h-64">
      <Menubar {...args} defaultValue="arquivo">
        <MenubarMenu value="arquivo">
          <MenubarTrigger>Arquivo</MenubarTrigger>
          <MenubarContent>
            <MenubarItem>
              Novo texto <MenubarShortcut>Ctrl N</MenubarShortcut>
            </MenubarItem>
            <MenubarItem disabled>Reverter</MenubarItem>
            <MenubarSeparator />
            <MenubarItem variant="destructive">Apagar</MenubarItem>
          </MenubarContent>
        </MenubarMenu>
        <MenubarMenu value="ver">
          <MenubarTrigger>Ver</MenubarTrigger>
          <MenubarContent>
            <MenubarCheckboxItem checked>Mostrar notas</MenubarCheckboxItem>
          </MenubarContent>
        </MenubarMenu>
      </Menubar>
    </div>
  ),
} satisfies Meta<typeof Menubar>
export default meta
type Story = StoryObj<typeof meta>

export const Aberta: Story = {}
