import type { Meta, StoryObj } from "@storybook/nextjs-vite"

import { GrafismoDoppler } from "@/components/koru/grafismo-doppler"
import { CHAVES_GRAFISMO } from "@/lib/grafismo/mapa"

/*
 * O componente real, com o SVG vindo da rota /grafismo/… (no Storybook,
 * servida pelo plugin de .storybook/main.ts; só no `storybook dev`).
 */
const meta = {
  title: "Grafismos/GrafismoDoppler (componente)",
  component: GrafismoDoppler,
  args: { chave: "contos/temiku", proporcao: 1.5, prioridade: false },
  argTypes: {
    chave: { control: "select", options: [...CHAVES_GRAFISMO] },
    proporcao: { control: { type: "range", min: 0.5, max: 4, step: 0.05 } },
  },
  decorators: [
    (Story, { args }) => (
      <div
        className="relative w-full max-w-[720px] overflow-hidden rounded-md"
        style={{ aspectRatio: String(typeof args.proporcao === "number" ? args.proporcao : 1) }}
      >
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof GrafismoDoppler>
export default meta
type Story = StoryObj<typeof meta>

export const Card: Story = { args: { proporcao: 1 } }
export const CapaDeLeitura: Story = { name: "Capa de leitura (2,66:1)", args: { chave: "livro/01", proporcao: 2.66 } }
export const PrimeiraDobra: Story = { name: "Primeira dobra (3 camadas)", args: { chave: "mundo", proporcao: 1.5, prioridade: true } }
