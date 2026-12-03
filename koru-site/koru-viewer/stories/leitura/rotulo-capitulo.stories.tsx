import type { Meta, StoryObj } from "@storybook/nextjs-vite"
import type * as React from "react"

import { RotuloCapitulo } from "@/components/leitura/rotulo-capitulo"

/*
 * h2 de cada seção do texto (R6, TIP-02): Inter Tight 300 no token
 * --text-leitura-secao, no eixo da coluna; o numeral ("I", "Regra 01",
 * "Era IV") vira rótulo em caixa alta acima do título; títulos em CAIXA
 * ALTA no arquivo aparecem em caixa de frase; bolinha da cor da obra.
 */
const meta = {
  title: "Leitura/RotuloCapitulo",
  component: RotuloCapitulo,
  args: { children: "I. A escuta" },
  argTypes: { children: { control: "text" } },
  decorators: [
    (Story) => (
      <div className="px-6 py-6 text-leitura" style={{ "--cor-obra": "var(--color-azulfrio)" } as React.CSSProperties}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof RotuloCapitulo>
export default meta
type Story = StoryObj<typeof meta>

export const NumeralETexto: Story = {}
export const SoNumeral: Story = { args: { children: "VI." } }
export const SoTexto: Story = { args: { children: "O que o Bomi Veh guarda" } }
export const NumeralArabico: Story = { args: { children: "12 · O retorno" } }
export const Regra: Story = { args: { children: "REGRA 01, Declare sua intenção antes de agir." } }
export const EraEmCaixaAlta: Story = { args: { children: "ERA IV, O GRANDE SILÊNCIO: RUPTURA DO ACORDO" } }
export const CaixaAltaComNomes: Story = { args: { children: "RIMBA NGOZI, A FLORESTA SAGRADA" } }
