import type { Meta, StoryObj } from "@storybook/nextjs-vite"

import {
  SkeletonEntrar,
  SkeletonFicha,
  SkeletonHome,
  SkeletonLeitura,
  SkeletonLinhas,
  SkeletonMundo,
} from "@/components/ui/skeletons"

const meta = {
  title: "UI/Skeletons (páginas)",
  component: SkeletonLeitura,
  parameters: { layout: "fullscreen" },
} satisfies Meta<typeof SkeletonLeitura>
export default meta
type Story = StoryObj<typeof meta>

/* Cada esqueleto usa as mesmas caixas da página e linhas de 1lh na
   tipografia real (medido em 390 e 1440 contra a página pronta). Toda barra
   tem o raio de 6px (FORM-02). Pulso de 2s; sob reduced-motion tudo fica
   parado. Sem o cabeçalho do site aqui: na rota, tudo desce 56px. */
export const Leitura: Story = {}
export const Home: Story = { render: () => <SkeletonHome /> }
export const Mundo: Story = { render: () => <SkeletonMundo /> }
export const Ficha: Story = { render: () => <SkeletonFicha /> }
export const Entrar: Story = { render: () => <SkeletonEntrar /> }

/* SkeletonLinhas: cada linha mede 1lh das classes recebidas, então a altura
   segue o token (--text-*--line-height). À direita, o texto real na mesma
   tipografia (uma linha), para comparar as alturas. */
const AMOSTRAS = [
  { classe: "font-display text-title", texto: "Temiku", larguras: ["5em"] },
  { classe: "text-obra", texto: "O Bomi Veh.", larguras: ["100%"] },
  { classe: "text-ui", texto: "É opcional.", larguras: ["100%"] },
] as const

export const Linhas: Story = {
  name: "SkeletonLinhas (entrelinha real)",
  render: () => (
    <div className="site-container flex flex-col gap-8 py-8">
      {AMOSTRAS.map((a) => (
        <div key={a.classe} className="grid grid-cols-2 items-start gap-6">
          <SkeletonLinhas className={a.classe} larguras={a.larguras} />
          <p className={a.classe}>{a.texto}</p>
        </div>
      ))}
    </div>
  ),
}
