import type { Meta, StoryObj } from "@storybook/nextjs-vite"

import { EsqueletoLeitoras, EsqueletoOndeParam, ErroLeitoras } from "@/components/admin/leitoras"

/* R6 · ADM-13/HEU-11: estados de carregando (esqueletos nas proporções reais da lista e do detalhe) e de erro (com saída). */
const meta = {
  title: "Admin/Leitoras/Estados",
  component: ErroLeitoras,
} satisfies Meta<typeof ErroLeitoras>
export default meta
type Story = StoryObj<typeof meta>

export const Erro: Story = { args: { onTentar: () => {} } }
export const ErroSemTentar: Story = { args: {} }
export const Carregando: Story = { render: () => <EsqueletoLeitoras /> }
export const CarregandoDetalhe: Story = { render: () => <EsqueletoOndeParam /> }
