import type { Meta, StoryObj } from "@storybook/nextjs-vite"
import type * as React from "react"

import { Sumario } from "@/components/leitura/sumario"
import { ProvedorNavegacao } from "@/components/leitura/navegacao-leitura"
import { ComNavegacao, ITENS, OBRAS, TextoAmostra, navegacaoDe, type ChaveObra } from "./amostras"

type Args = Omit<React.ComponentProps<typeof Sumario>, "obra"> & { obra: ChaveObra }

/*
 * Sumário com a linha de progresso. Em contos e na bíblia, as seções do
 * texto; no livro, os capítulos (e as seções do aberto dentro dele).
 * R6 (PAR-06, HIE-02): mais de 7 escolhas viram grupos rotulados de até 7
 * ("Capítulos I a VII", "Seções 1 a 4"); capítulo não liberado vai para
 * "Em breve", sem link.
 */
const meta = {
  title: "Leitura/Sumario",
  args: { obra: "amara", itens: ITENS, titulo: "Sumário" },
  argTypes: {
    obra: { control: "select", options: Object.keys(OBRAS) },
    itens: { control: false },
  },
  render: ({ obra, ...args }) => (
    <ComNavegacao obra={OBRAS[obra]}>
      <div className="w-[18rem]">
        <Sumario obra={OBRAS[obra]} {...args} />
      </div>
    </ComNavegacao>
  ),
} satisfies Meta<Args>
export default meta
type Story = StoryObj<typeof meta>

export const Conto: Story = {}
export const Capitulo: Story = { args: { obra: "capitulo" } }
export const CapituloSemSecoes: Story = { args: { obra: "capitulo", itens: [] } }
export const Biblia: Story = { args: { obra: "biblia" } }
/** Bíblia com 8 seções (parte 03): dois grupos de 4, cada um com rótulo (PAR-06). */
export const BibliaOitoSecoes: Story = {
  args: {
    obra: "biblia",
    itens: [
      "Os asas, os ciclos do Akwu",
      "Ciclo de memória-energia",
      "Bomi Veh, 6 estados documentados",
      "Tecnologia: Nguvu-chi vs. Mwanga-ji",
      "Reprodução por espécie",
      "Sustento por espécie",
      "Morte e retorno por espécie",
      "Cadeia de dependências",
    ].map((titulo, i) => ({ id: `secao-${i + 1}`, titulo })),
  },
}
/** Livro com os 13 capítulos no ar: "Capítulos I a VII" e "Capítulos VIII a XII e Epílogo". */
export const LivroAgrupado: Story = { args: { obra: "capitulo", itens: [] } }
/** Livro sendo lançado aos poucos: do V em diante, "Em breve", sem link (FLX-01). */
export const LivroEmAndamento: Story = {
  args: { obra: "capitulo", itens: [] },
  render: ({ obra, ...args }) => {
    const nav = navegacaoDe(OBRAS[obra])
    const capitulos = nav.capitulos.map((c, i) => ({ ...c, publicado: i < 4 }))
    return (
      <ProvedorNavegacao valor={{ ...nav, capitulos }}>
        <div className="w-[18rem]">
          <Sumario obra={OBRAS[obra]} {...args} />
        </div>
      </ProvedorNavegacao>
    )
  },
}
/** titulo="" esconde o título (o sheet já tem o dele). */
export const SemTitulo: Story = { args: { titulo: "" } }

/** Ao lado do texto: role e veja a seção atual e a linha acompanharem. */
export const ComTexto: Story = {
  parameters: { layout: "fullscreen" },
  render: ({ obra, ...args }) => (
    <ComNavegacao obra={OBRAS[obra]}>
      <div className="site-container grid grid-cols-[minmax(0,1fr)_16rem] gap-10 py-10">
        <TextoAmostra slug={OBRAS[obra].slug} />
        <div className="sticky top-6 self-start">
          <Sumario obra={OBRAS[obra]} {...args} />
        </div>
      </div>
    </ComNavegacao>
  ),
}
