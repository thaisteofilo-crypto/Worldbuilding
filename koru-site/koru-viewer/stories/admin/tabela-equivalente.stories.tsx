import type { Meta, StoryObj } from "@storybook/nextjs-vite"

import { TabelaEquivalente } from "@/components/admin/leitoras"

const meta = {
  title: "Admin/TabelaEquivalente",
  component: TabelaEquivalente,
  args: {
    rotulo: "Estados do Bomi Veh em tabela",
    children: (
      <table className="w-full text-ui">
        <tbody>
          <tr className="border-b border-mist-200">
            <th scope="row" className="py-2 text-left font-normal">Vivo</th>
            <td className="text-right">lilás, processando</td>
          </tr>
          <tr className="border-b border-mist-200">
            <th scope="row" className="py-2 text-left font-normal">Solidificado</th>
            <td className="text-right">denso, escuro</td>
          </tr>
          <tr>
            <th scope="row" className="py-2 text-left font-normal">Azul-frio</th>
            <td className="text-right">um caso documentado</td>
          </tr>
        </tbody>
      </table>
    ),
  },
} satisfies Meta<typeof TabelaEquivalente>
export default meta
type Story = StoryObj<typeof meta>

export const Fechada: Story = {}
export const Aberta: Story = {
  play: async ({ canvasElement }) => {
    canvasElement.querySelector("details")?.setAttribute("open", "")
  },
}
