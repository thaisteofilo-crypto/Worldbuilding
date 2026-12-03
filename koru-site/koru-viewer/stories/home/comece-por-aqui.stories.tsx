import type { Meta, StoryObj } from "@storybook/nextjs-vite"

import { ComecePorAqui } from "@/components/home/comece-por-aqui"
import { GrafismoDoppler } from "@/components/koru/grafismo-doppler"

/*
 * R6 (FLX-01, HIE-01): o caminho de leitura da home na ordem da autora.
 * 1. Bíblia do Mundo: o maior card, primeiro, com a única pílula preta.
 * 2. Contos: o passo seguinte (secundária "Ler o primeiro conto").
 * 3. Livro: publicação em andamento (partes no ar e o próximo agendado,
 *    só quando a autora agendou; nunca uma data inventada).
 * "Com leitura salva": a seção ganha data-retomada (o "Continuar" do topo
 * vira a primária) e a pílula do passo 1 passa a secundária.
 */
const ilustracao = <GrafismoDoppler chave="mundo" ajuste="cobrir" proporcao={{ base: 2.4, lg: 1 }} />

const meta = {
  title: "Home/ComecePorAqui",
  component: ComecePorAqui,
  parameters: { layout: "fullscreen" },
  args: {
    bibliaHref: "/mundo",
    primeiroConto: { href: "/contos/amara", nome: "Amara" },
    totalContos: 9,
    livro: { noAr: 4, total: 13, primeiro: { href: "/livro/01", titulo: "O que ela é" }, proximo: { titulo: "capítulo 5", quando: "12 de dezembro" } },
    ilustracao,
  },
  decorators: [
    (Story) => (
      <div className="group/home site-container py-10">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof ComecePorAqui>
export default meta
type Story = StoryObj<typeof meta>

export const LivroEmAndamento: Story = {}

export const LivroCompleto: Story = {
  args: { livro: { noAr: 13, total: 13, primeiro: { href: "/livro/01", titulo: "O que ela é" }, proximo: null } },
}

export const SoABiblia: Story = {
  name: "Só a Bíblia no ar (contos e livro ainda não saíram)",
  args: { primeiroConto: null, totalContos: 0, livro: { noAr: 0, total: 13, primeiro: null, proximo: null } },
}

export const ComLeituraSalva: Story = {
  name: "Com leitura salva (passo 1 vira secundária)",
  decorators: [
    (Story) => (
      <div data-retomada="" className="group/home">
        <Story />
      </div>
    ),
  ],
}

export const Celular: Story = {
  parameters: { viewport: { defaultViewport: "mobile1" } },
  decorators: [(Story) => <div style={{ width: 390 }}>{Story()}</div>],
}
