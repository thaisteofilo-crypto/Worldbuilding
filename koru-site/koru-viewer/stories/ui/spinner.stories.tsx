import type { Meta, StoryObj } from "@storybook/nextjs-vite"

import { Spinner } from "@/components/ui/spinner"

/*
 * Giro com ease-in-out (nunca linear). Sob reduced-motion para e vira anel
 * tracejado. Para blocos de página use Skeleton (HEU-02).
 */
const meta = {
  title: "UI/Spinner",
  component: Spinner,
} satisfies Meta<typeof Spinner>
export default meta
type Story = StoryObj<typeof meta>

export const Padrao: Story = {}
export const Grande: Story = { args: { className: "size-8" } }
export const NoTexto: Story = {
  name: "Junto de um texto",
  render: () => (
    <p className="flex items-center gap-2 font-sans text-ui">
      <Spinner aria-label="Salvando" /> Salvando o capítulo
    </p>
  ),
}
