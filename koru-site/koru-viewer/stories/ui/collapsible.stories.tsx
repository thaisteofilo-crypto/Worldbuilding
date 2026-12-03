import type { Meta, StoryObj } from "@storybook/nextjs-vite"
import { CaretDownIcon } from "@phosphor-icons/react"
import { expect, userEvent, waitFor, within } from "storybook/test"

import { Button } from "@/components/ui/button"
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible"

const meta = {
  title: "UI/Collapsible",
  component: Collapsible,
  args: { defaultOpen: false },
  render: (args) => (
    <Collapsible {...args} className="max-w-sm">
      <CollapsibleTrigger asChild>
        <Button variant="secundaria" className="group w-full justify-between">
          Ver os cinco estados
          <CaretDownIcon
            aria-hidden="true"
            weight="fill"
            className="size-3 transition-[rotate] duration-200 ease-out group-aria-expanded:rotate-180"
          />
        </Button>
      </CollapsibleTrigger>
      <CollapsibleContent>
        <ul className="flex flex-col gap-2 pt-3 text-ui text-ink">
          <li>Vivo, em lilás</li>
          <li>Solidificado, denso e escuro</li>
          <li>Preto, irreversível sem intervenção</li>
          <li>Cinza permanente</li>
          <li>Azul-frio, o caso de Amara</li>
        </ul>
      </CollapsibleContent>
    </Collapsible>
  ),
} satisfies Meta<typeof Collapsible>
export default meta
type Story = StoryObj<typeof meta>

/* Abre em 200ms ease-in-out e fecha em 150ms ease-out, por transição de
   altura e opacidade (como o acordeão). */
export const Fechado: Story = {}
export const Aberto: Story = { args: { defaultOpen: true } }

/* Desabilitado: o botão ganha fio tracejado e o painel não abre. */
export const Desabilitado: Story = { args: { disabled: true } }

export const AbreComEnter: Story = {
  name: "Teclado: Enter abre e fecha",
  play: async ({ canvasElement }) => {
    const gatilho = within(canvasElement).getByRole("button", { name: /Ver os cinco estados/ })
    await expect(gatilho).toHaveAttribute("aria-expanded", "false")
    gatilho.focus()
    await userEvent.keyboard("{Enter}")
    await waitFor(() => expect(gatilho).toHaveAttribute("aria-expanded", "true"))
    await userEvent.keyboard("{Enter}")
    await waitFor(() => expect(gatilho).toHaveAttribute("aria-expanded", "false"))
  },
}
