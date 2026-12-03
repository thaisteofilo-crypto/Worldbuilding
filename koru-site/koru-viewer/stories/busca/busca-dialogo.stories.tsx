import type { Meta, StoryObj } from "@storybook/nextjs-vite"
import { fn } from "storybook/test"

import { BuscaSheet } from "@/components/busca/busca-dialogo"

import { RESPOSTA_BOMI } from "./_resposta"
import { comFetch } from "./_fetch"

/* Diálogo da busca (busca-dialogo.tsx): tela inteira no celular, painel no topo a partir de 768px.
 * BP-02: o /api/search é simulado (_fetch.ts); no Storybook a rota do Next não existe. */
const meta = {
  title: "Busca/BuscaSheet",
  component: BuscaSheet,
  parameters: { layout: "fullscreen" },
  args: { aberto: true, aoMudar: fn() },
  beforeEach: comFetch({ json: RESPOSTA_BOMI }),
  argTypes: { aberto: { control: "boolean" } },
} satisfies Meta<typeof BuscaSheet>
export default meta
type Story = StoryObj<typeof meta>

export const Aberto: Story = {}
export const Fechado: Story = { args: { aberto: false } }
