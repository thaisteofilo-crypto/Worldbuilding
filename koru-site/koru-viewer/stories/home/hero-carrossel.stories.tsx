import type { Meta, StoryObj } from "@storybook/nextjs-vite"
import * as React from "react"

import { CATALOGO } from "@/lib/navigation"
import { HeroCarrossel, type SlideHero } from "@/components/home/hero-carrossel"

/*
 * Carrossel do hero (HOME-01, Figma 55:150): Mundo primeiro (decisão
 * travada), depois Bíblia, Personagens ("Ver os personagens" leva a
 * /mundo#personagens) e Livro. Sem contador nem número nos rótulos (UX-01).
 * Ponto ativo cresce por scale-x em 200ms (escala --ease-out, cor ease; não
 * anima width); o inativo é ink a 60% (A11Y-02, >= 3:1 sobre o papel).
 * Setas na secundária sage (IDV-04), desabilitada com fio tracejado.
 * Rolagem suave só sem reduced-motion. Quem já viu o Mundo ou tem progresso
 * abre no Livro antes da 1ª pintura (script inline; story "Volta"): o
 * script também passa a pílula preta e o `inert` do Mundo para o Livro e
 * esconde o atalho "Ir direto ao Livro" da home (rodada 4).
 * A ilustração aqui é um bloco mist-100 (no site, imagem ou grafismo Faixas
 * montado no servidor por hero.tsx).
 */
const ilustracao = <span aria-hidden="true" className="absolute inset-0 block bg-mist-100" />

const base = { continuar: null, oferta: null, rotuloOuvir: null, ilustracao, ilustracaoDescrita: false }

const SLIDES: SlideHero[] = [
  {
    ...base,
    chave: "mundo",
    rotulo: "Mundo",
    titulo: "As regras",
    descricao: "Os treze acordos com o mundo, e o que acontece quando um deles se quebra.",
    href: "/mundo",
    cta: "Começar pelo Mundo",
    rotuloOuvir: "Ouvir as regras",
  },
  {
    ...base,
    chave: "biblia/parte-00",
    rotulo: "Bíblia",
    titulo: "A Bíblia de Korú",
    descricao: "Partes 00 a 08: a língua, a física, a geografia, o ciclo da memória e as seis eras.",
    href: "/biblia/parte-00",
    cta: "Ler",
  },
  {
    ...base,
    chave: "contos/temiku",
    rotulo: "Contos",
    titulo: "Nove personagens",
    descricao: "Um conto para cada um deles, escrito do lugar onde a memória pesa.",
    href: "/mundo#personagens",
    cta: "Ver os personagens",
  },
  {
    ...base,
    chave: "livro/01",
    rotulo: "Livro",
    titulo: "A História de Temiku",
    descricao: "Doze capítulos e um epílogo.",
    href: CATALOGO.livro[0].href,
    cta: "Começar a ler",
    continuar: CATALOGO.livro[0],
  },
]

const meta = {
  title: "Home/HeroCarrossel",
  component: HeroCarrossel,
  parameters: { layout: "fullscreen" },
  args: { slides: SLIDES },
  argTypes: { slides: { control: false } },
  decorators: [
    (Story) => (
      <div className="site-container py-10">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof HeroCarrossel>
export default meta
type Story = StoryObj<typeof meta>

export const Padrao: Story = {}
export const Celular: Story = {
  name: "Celular (390px)",
  decorators: [(Story) => <div style={{ width: 390 }}>{Story()}</div>],
}

/** Marca o Mundo como visto só enquanto a story está aberta (limpa ao sair). */
function ComMundoVisto({ children }: { children: React.ReactNode }) {
  try {
    window.localStorage.setItem("koru:mundo:visto", "1")
  } catch {}
  React.useEffect(
    () => () => {
      try {
        window.localStorage.removeItem("koru:mundo:visto")
      } catch {}
    },
    []
  )
  return <>{children}</>
}

/** UX-01: com koru:mundo:visto no aparelho, o carrossel abre no Livro sem salto, com "Começar a ler" já preto e clicável. */
export const Volta: Story = {
  name: "Volta (Mundo já visto: abre no Livro)",
  decorators: [
    (Story) => (
      <ComMundoVisto>
        <Story />
      </ComMundoVisto>
    ),
  ],
}
