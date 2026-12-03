import type { Meta, StoryObj } from "@storybook/nextjs-vite"

import { ObrasLeitoras } from "@/components/admin/leitoras-obras"
import { OBRAS_LEITORAS } from "./_leitoras-amostra"

/*
 * R6 · ADM-13: quem chegou ao fim, por obra. A resposta de A2 ("Maior taxa
 * de fim") com a única ação primária ("Ver onde param") e "Outra obra";
 * medidores agrupados por seção (Bíblia do Mundo → Contos → Livro, HIE-02),
 * barras na mesma escala (0–100% de quem abriu), ordenável pelo menu
 * "Ordenar" (amostras com menos de 5 aberturas não disputam).
 */
const meta = {
  title: "Admin/Leitoras/ObrasLeitoras",
  component: ObrasLeitoras,
  args: { obras: OBRAS_LEITORAS, periodo: "7d" },
  argTypes: {
    periodo: { control: "inline-radio", options: ["hoje", "7d", "30d"] },
    ordemInicial: { control: "inline-radio", options: ["taxa", "abertas", "site"] },
  },
} satisfies Meta<typeof ObrasLeitoras>
export default meta
type Story = StoryObj<typeof meta>

export const PorTaxaDeFim: Story = {}
export const SoPoucasLeituras: Story = {
  args: { obras: OBRAS_LEITORAS.map((o) => ({ ...o, abriram: 3, comecaram: 2, metade: 1, terminaram: 1 })) },
}
export const MaisAbertas: Story = { args: { ordemInicial: "abertas" } }
export const OrdemDoSite: Story = { args: { ordemInicial: "site" } }
export const UmaObra: Story = { args: { obras: OBRAS_LEITORAS.slice(0, 1) } }
export const NinguemTerminou: Story = {
  args: { obras: OBRAS_LEITORAS.map((o) => ({ ...o, metade: 0, terminaram: 0, ouviram: 0 })) },
}
export const SemObras: Story = { args: { obras: [] } }
