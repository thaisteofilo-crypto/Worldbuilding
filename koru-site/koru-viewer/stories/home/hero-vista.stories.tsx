import type { Meta, StoryObj } from "@storybook/nextjs-vite"

import { HeroVista } from "@/components/home/hero-vista"
import { GrafismoDoppler } from "@/components/koru/grafismo-doppler"

/*
 * Primeira dobra da home (R6: HIE-01/03, FLX-01, TIP-01). components/home/hero.tsx
 * busca os dados no servidor e entrega a HeroVista, desenhada aqui.
 * Responde sem rolar "onde estou, o que é isto, o que faço agora":
 * h1 "Korú" e a frase; o caminho Bíblia (ação primária) → Contos → Livro.
 * 3 faixas de tamanho: título (h1 e "Bíblia do Mundo", text-leitura-titulo),
 * texto (títulos dos passos 2 e 3 e frases) e interface (rótulos e ações).
 * O "Continuar" (só com leitura salva) entra por script antes da pintura;
 * veja Home/Retomar e Home/ComecePorAqui › Com leitura salva.
 */
const ilustracao = <GrafismoDoppler chave="mundo" ajuste="cobrir" proporcao={{ base: 2.4, lg: 1 }} />

const meta = {
  title: "Home/Hero (primeira dobra)",
  component: HeroVista,
  parameters: { layout: "fullscreen", nextjs: { navigation: { pathname: "/" } } },
  args: {
    frase: "Um mundo cuja física é feita de memória.",
    comece: {
      bibliaHref: "/mundo",
      primeiroConto: { href: "/contos/amara", nome: "Amara" },
      totalContos: 9,
      livro: { noAr: 13, total: 13, primeiro: { href: "/livro/01", titulo: "O que ela é" }, proximo: null },
      ilustracao,
    },
  },
} satisfies Meta<typeof HeroVista>
export default meta
type Story = StoryObj<typeof meta>

export const Completa: Story = { name: "Tudo publicado" }

export const LivroEmAndamento: Story = {
  name: "Livro em andamento (próximo agendado pela autora)",
  args: {
    comece: {
      ...meta.args.comece,
      livro: { noAr: 4, total: 13, primeiro: { href: "/livro/01", titulo: "O que ela é" }, proximo: { titulo: "capítulo 5", quando: "12 de dezembro" } },
    },
  },
}

export const SoABiblia: Story = {
  name: "Só a Bíblia no ar (lançamento 1)",
  args: {
    comece: { ...meta.args.comece, primeiroConto: null, totalContos: 0, livro: { noAr: 0, total: 13, primeiro: null, proximo: null } },
  },
}

export const Celular: Story = {
  name: "Celular (390)",
  globals: { viewport: { value: "mobile1" } },
  decorators: [(Story) => <div style={{ width: 390 }}>{Story()}</div>],
}

export const EditorAoVivo: Story = { name: "No editor ao vivo do admin (sem Continuar)", args: { editor: true } }
