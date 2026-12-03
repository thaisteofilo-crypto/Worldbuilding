import type { Meta, StoryObj } from "@storybook/nextjs-vite"

import { Retomada } from "@/components/leitura/retomada"
import { ComNavegacao, OBRAS, TextoAmostra } from "./amostras"

/*
 * Retomada da leitura (LEI-03, MUN-01): entre 3% e 95%, o texto abre no
 * parágrafo salvo e mostra "Você parou aqui" por 3 s (pílula, fade). Sem
 * progresso não há nada visível. Role o texto, recarregue a story e o aviso
 * aparece. R6, rodada 2 (PAR-01): o parágrafo retomado fica 56px abaixo do
 * cabeçalho (o aviso cabe no vão, sem cobrir o texto) e o cromo (cabeçalho e
 * caixa de controles) volta junto.
 */
const meta = {
  title: "Leitura/Retomada",
  component: Retomada,
  parameters: { layout: "fullscreen" },
  args: { slug: OBRAS.amara.slug },
  render: (args) => (
    <ComNavegacao obra={OBRAS.amara}>
      <div className="site-container py-10">
        <TextoAmostra slug={args.slug} />
        <Retomada {...args} />
      </div>
    </ComNavegacao>
  ),
} satisfies Meta<typeof Retomada>
export default meta
type Story = StoryObj<typeof meta>

export const NoTexto: Story = {}
