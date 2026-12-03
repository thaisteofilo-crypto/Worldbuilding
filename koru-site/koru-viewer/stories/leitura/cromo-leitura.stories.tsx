import type { Meta, StoryObj } from "@storybook/nextjs-vite"

import { CromoLeitura } from "@/components/leitura/cromo-leitura"
import { ComNavegacao, ITENS, OBRAS, TextoAmostra, ofertaDe } from "./amostras"

/*
 * Cromo da leitura (R6: CTL-01, PAR-05): monta a caixa de controles única
 * (Ouvir ou "Áudio em breve", Aa, Sumário), que some ao rolar para baixo e
 * volta ao subir, em 200ms na curva de gaveta (opacidade em ease-out). Sob
 * movimento reduzido, só opacidade. Role a página para ver. No fim do texto
 * a caixa fica `inert` (fora do Tab, nunca focada coberta).
 */
const meta = {
  title: "Leitura/CromoLeitura",
  component: CromoLeitura,
  parameters: { layout: "fullscreen" },
  args: { obra: OBRAS.amara, itens: ITENS, oferta: null },
  argTypes: { obra: { control: false }, itens: { control: false }, oferta: { control: false }, extras: { control: false } },
  render: (args) => (
    <ComNavegacao obra={args.obra}>
      <div className="site-container py-10">
        <TextoAmostra slug={args.obra.slug} />
        <CromoLeitura {...args} />
      </div>
    </ComNavegacao>
  ),
} satisfies Meta<typeof CromoLeitura>
export default meta
type Story = StoryObj<typeof meta>

export const SemAudio: Story = {}
export const ComAudio: Story = { args: { oferta: ofertaDe(OBRAS.amara) } }
