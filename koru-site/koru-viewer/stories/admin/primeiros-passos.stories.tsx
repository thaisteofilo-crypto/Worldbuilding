import type { Meta, StoryObj } from "@storybook/nextjs-vite"

import { ProximoPasso } from "@/components/admin/primeiros-passos"
import { PASSO_AGENDADO, PASSO_AUDIO, PASSO_PUBLICAR } from "./_amostras"

/*
 * R6 (HIE-01, FLX-01): faixa "Próximo passo" do painel, seguindo o plano
 * Bíblia → contos → livro. Com ação, é a única pílula preta da tela.
 */
const meta = {
  title: "Admin/ProximoPasso",
  component: ProximoPasso,
  args: { passo: PASSO_PUBLICAR },
} satisfies Meta<typeof ProximoPasso>
export default meta
type Story = StoryObj<typeof meta>

export const PublicarRascunho: Story = {}
export const AgendadoSemAcao: Story = { args: { passo: PASSO_AGENDADO } }
export const PrimeiroAudio: Story = { args: { passo: PASSO_AUDIO } }
/** Tudo feito: o bloco some (não renderiza nada). */
export const TudoFeito: Story = { args: { passo: null } }
export const Celular: Story = { globals: { viewport: { value: "mobile1", isRotated: false } } }
