import type { Meta, StoryObj } from "@storybook/nextjs-vite"

import { CLASSE_ROTULO, RotuloObra } from "@/components/leitura/rotulo-capitulo"
import { OBRAS, type ChaveObra } from "./amostras"

/*
 * Linha curta acima do título da leitura ("Capítulo II", "Conto de origem",
 * "Bíblia do Mundo"). R6, rodada 2 (TIP-05, HIE-01): IGUAL nos 4 tipos,
 * ponto + texto, no degrau do corpo (--text-leitura) e em cor de apoio. O
 * ponto é o da personagem (livro e contos) ou o ponto vazio da Bíblia e do
 * Mundo. Sem caixa alta: a 1ª tela da leitura fica com 3 degraus de ênfase
 * (título, seção, texto). CLASSE_ROTULO segue para os rótulos de índice.
 */
const meta = {
  title: "Leitura/RotuloObra",
  args: { obra: "amara" },
  argTypes: { obra: { control: "select", options: Object.keys(OBRAS) } },
  render: ({ obra }) => <RotuloObra obra={OBRAS[obra]} />,
} satisfies Meta<{ obra: ChaveObra }>
export default meta
type Story = StoryObj<typeof meta>

export const ContoDeOrigem: Story = {}
export const ContoDeContexto: Story = { args: { obra: "beku" } }
export const Capitulo: Story = { args: { obra: "capitulo" } }
export const Epilogo: Story = { args: { obra: "epilogo" } }
export const Biblia: Story = { args: { obra: "biblia" } }
/** Mundo: o h1 já é "Bíblia do Mundo"; o rótulo diz o papel da página. */
export const Mundo: Story = { args: { obra: "mundo" } }
/** Os 4 tipos lado a lado: o mesmo desenho (TIP-05). */
export const OsQuatroTipos: Story = {
  render: () => (
    <div className="flex flex-col items-start gap-4">
      <RotuloObra obra={OBRAS.capitulo} />
      <RotuloObra obra={OBRAS.amara} />
      <RotuloObra obra={OBRAS.biblia} />
      <RotuloObra obra={OBRAS.mundo} />
    </div>
  ),
}
/** Rótulo de índice em /mundo: mesma CLASSE_ROTULO do rótulo da obra (DIAG-01). */
export const RotuloDeIndice: Story = {
  name: "Rótulo de índice (Personagens)",
  render: ({ obra }) => (
    <div className="flex flex-col items-start gap-4">
      <RotuloObra obra={OBRAS[obra]} />
      <h2 className={CLASSE_ROTULO}>Personagens</h2>
    </div>
  ),
}
