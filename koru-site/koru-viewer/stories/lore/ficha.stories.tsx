import type { Meta, StoryObj } from "@storybook/nextjs-vite"

import { Ficha } from "@/components/lore/ficha"
import { FICHAS } from "@/components/lore/fichas"
import { characterOrder } from "@/lib/characters"

/*
 * Ficha de personagem (Server Component síncrono, renderiza no cliente aqui).
 * Sem imagem enviada, a capa é o grafismo Doppler, servido pela rota
 * /grafismo do Next (pode não aparecer no Storybook).
 * 2026-11-04: os <details> abrem com altura suave (DETALHES_SUAVE) e `.press-grande` nas conexões.
 * R6, rodada 2 (HIE-01, A11Y-11, UI-01): o nome (h1) vem primeiro e a imagem depois
 * (38svh no celular); "Personagem" no degrau do corpo, em cor de apoio; o botão
 * "Ler o conto" no alto, longe dos flutuantes; as conexões sem aria-label (o
 * nome acessível é o texto visível).
 */
const meta = {
  title: "Lore/Ficha",
  component: Ficha,
  parameters: { layout: "fullscreen" },
  args: { ficha: FICHAS.temiku, imagem: null, temConto: true, de: null },
  argTypes: {
    ficha: {
      control: "select",
      options: characterOrder,
      mapping: FICHAS,
    },
    imagem: { control: false },
    de: { control: "text" },
  },
} satisfies Meta<typeof Ficha>
export default meta
type Story = StoryObj<typeof meta>

export const Temiku: Story = {}
/** Oruku não tem imagem: só o rastro azul-frio. */
export const Oruku: Story = { args: { ficha: FICHAS.oruku } }
/** Aberta de uma leitura: mostra "Voltar ao texto". */
export const AbertaDaLeitura: Story = { args: { ficha: FICHAS.amara, de: "/contos/amara" } }
/** Detalhes abertos: altura suave (200ms) e conexões com nome acessível ("Amara, mãe"). */
export const DetalhesAbertos: Story = {
  name: "Detalhes abertos (Conexões)",
  play: async ({ canvasElement }) => {
    await new Promise((r) => setTimeout(r, 400))
    canvasElement.querySelectorAll("details").forEach((d) => (d.open = true))
  },
}
/** Sem conto publicado: sem o botão "Ler o conto". */
export const SemConto: Story = { args: { ficha: FICHAS.kairo, temConto: false } }
