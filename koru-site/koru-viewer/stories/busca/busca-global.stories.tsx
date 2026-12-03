import type { Meta, StoryObj } from "@storybook/nextjs-vite"

import { Button } from "@/components/ui/button"
import { BuscaGlobal, abrirBusca } from "@/components/busca/busca-sheet"

/*
 * BuscaGlobal (busca-sheet.tsx): não desenha nada até a primeira abertura.
 * Abre pelo atalho "/" ou Ctrl+K (⌘K), ou por abrirBusca().
 */
const meta = {
  title: "Busca/BuscaGlobal",
  component: BuscaGlobal,
  parameters: { layout: "fullscreen" },
  render: () => (
    <div className="flex flex-col items-start gap-3 p-6">
      <p className="text-ui">Tecle “/” ou Ctrl+K, ou use o botão.</p>
      <Button variant="secundaria" size="compacto" onClick={abrirBusca}>
        Buscar
      </Button>
      <BuscaGlobal />
    </div>
  ),
} satisfies Meta<typeof BuscaGlobal>
export default meta
type Story = StoryObj<typeof meta>

export const Padrao: Story = {}
