import type { Meta, StoryObj } from "@storybook/nextjs-vite"

import {
  Command,
  CommandDialog,
  CommandGroup,
  CommandItem,
  CommandList,
  CommandSeparator,
  CommandShortcut,
} from "@/components/ui/command"

const itens = (
  <>
    <CommandGroup heading="Páginas">
      <CommandItem>
        Contos <CommandShortcut>G C</CommandShortcut>
      </CommandItem>
      <CommandItem>Personagens</CommandItem>
      <CommandItem disabled>Epílogo</CommandItem>
    </CommandGroup>
    <CommandSeparator />
    <CommandGroup heading="Mundo">
      <CommandItem>Bomi Veh</CommandItem>
      <CommandItem>Luz Limiar</CommandItem>
    </CommandGroup>
  </>
)

const meta = {
  title: "UI/Command",
  component: Command,
  parameters: { layout: "centered" },
  render: (args) => (
    <div className="w-[420px] rounded-md border border-mist-200 shadow-float">
      <Command {...args} placeholder="Buscar no mundo" suggestions={itens} />
    </div>
  ),
} satisfies Meta<typeof Command>
export default meta
type Story = StoryObj<typeof meta>

export const Padrao: Story = {}
export const ComFechar: Story = { args: { onClose: () => {} } }
export const SemSugestoes: Story = {
  render: (args) => (
    <div className="w-[420px] rounded-md border border-mist-200 shadow-float">
      <Command {...args} placeholder="Buscar no mundo">
        <CommandList>{itens}</CommandList>
      </Command>
    </div>
  ),
}
export const NoDialogo: Story = {
  parameters: { layout: "fullscreen" },
  render: () => (
    <CommandDialog open title="Buscar no mundo" placeholder="Buscar no mundo">
      {itens}
    </CommandDialog>
  ),
}
