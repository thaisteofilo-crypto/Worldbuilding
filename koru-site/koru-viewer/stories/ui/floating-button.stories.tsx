import type { Meta, StoryObj } from "@storybook/nextjs-vite"
import { ChatCircleTextIcon, HeadphonesIcon } from "@phosphor-icons/react"
import { expect, within } from "storybook/test"

import { FloatingButton, FloatingStack } from "@/components/ui/floating-button"

const meta = {
  title: "UI/FloatingButton",
  component: FloatingButton,
  args: { label: "Ouvir Temiku", children: <HeadphonesIcon aria-hidden="true" /> },
} satisfies Meta<typeof FloatingButton>
export default meta
type Story = StoryObj<typeof meta>

/* O rótulo vira aria-label e title: o botão só tem ícone. */
export const Padrao: Story = {
  play: async ({ canvasElement }) => {
    const botao = within(canvasElement).getByRole("button", { name: "Ouvir Temiku" })
    await expect(botao).toHaveAttribute("type", "button")
    await expect(botao.getBoundingClientRect().width).toBeGreaterThanOrEqual(44)
  },
}
export const Hover: Story = { name: "Hover (forçado)", args: { className: "bg-mist-200" } }
export const Foco: Story = { name: "Foco (forçado)", args: { className: "outline-2 outline-offset-2 outline-ink" } }
export const Pressionado: Story = { name: "Pressionado (:active)", args: { className: "bg-mist-200", style: { scale: "var(--press-scale)" } } }
export const Expandido: Story = { name: "aria-expanded", args: { "aria-expanded": true } }
/* Borda tracejada, sem hover nem encolher; sem opacidade (IDV-03). */
export const Desabilitado: Story = { args: { disabled: true } }
export const Pilha: Story = {
  name: "FloatingStack (canto inferior direito)",
  parameters: { layout: "fullscreen" },
  render: () => (
    <div className="h-[60vh] p-6 text-ui" style={{ ["--player-h" as string]: "0px" }}>
      A pilha fica fixa no canto inferior direito, com safe-area.
      <FloatingStack>
        <FloatingButton label="Conversar sobre este texto">
          <ChatCircleTextIcon aria-hidden="true" />
        </FloatingButton>
        <FloatingButton label="Ouvir Amara">
          <HeadphonesIcon aria-hidden="true" />
        </FloatingButton>
      </FloatingStack>
    </div>
  ),
}
