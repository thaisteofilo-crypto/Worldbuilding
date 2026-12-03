import type { Meta, StoryObj } from "@storybook/nextjs-vite"
import type * as React from "react"

import type { Obra } from "@/lib/contracts"
import { Carrossel } from "@/components/home/carrossel"
import { corDaBolinha, tituloCurto } from "@/components/home/rotulos"
import { CharacterDot } from "@/components/koru/character-dot"
import { CATALOGO } from "@/lib/navigation"

/*
 * Trilho "Comece por aqui" das seções da home. Os cards imitam os de
 * secoes.tsx (Server Component), com a capa em degradê nas cores da obra
 * no lugar do grafismo (a rota /grafismo não existe no Storybook).
 */
function Card({ obra, rotulo }: { obra: Obra; rotulo: string }) {
  return (
    <li className="shrink-0 snap-start basis-[78%] sm:basis-[calc((100%-10px)/2)] md:basis-[calc((100%-20px)/3)] lg:basis-[calc((100%-30px)/4)]">
      <a href={obra.href} className="group block rounded-sm text-ink">
        <div
          className="relative aspect-square overflow-hidden rounded-sm bg-mist-100"
          style={{ background: `linear-gradient(160deg, ${obra.cores[0]}, ${obra.cores[1]})` }}
        />
        <h3 className="mt-2 font-serif text-obra">{tituloCurto(obra)}</h3>
        <p className="mt-1 flex items-center gap-1.5 text-caption uppercase">
          <CharacterDot label={rotulo} cor={corDaBolinha(obra)} decorativa />
          <span>{rotulo}</span>
        </p>
      </a>
    </li>
  )
}

type Args = React.ComponentProps<typeof Carrossel> & { quantidade: number }

const meta = {
  title: "Home/Carrossel",
  component: Carrossel,
  parameters: { layout: "fullscreen" },
  args: {
    idTitulo: "secao-contos",
    rotulo: "Contos",
    titulo: "Um conto para cada um deles",
    descricao: "Escritos do lugar onde a memória pesa. Comece por Amara, siga a ordem, ou entre por quem chamar primeiro.",
    quantidade: 9,
    children: null,
  },
  argTypes: {
    quantidade: { control: { type: "range", min: 1, max: 9, step: 1 } },
    children: { control: false },
    banner: { control: false },
  },
  render: ({ quantidade, ...args }) => (
    <div className="py-10">
      <Carrossel {...args}>
        {CATALOGO.contos.slice(0, quantidade).map((o) => (
          <Card key={o.slug} obra={o} rotulo={o.titulo.split(" · ")[1] ?? "Conto"} />
        ))}
      </Carrossel>
    </div>
  ),
} satisfies Meta<Args>
export default meta
type Story = StoryObj<typeof meta>

/** Nove contos: o trilho rola e as setas aparecem no desktop. */
export const Contos: Story = {}

/** Quatro cards cabem lado a lado no desktop: setas invisíveis. */
export const SemRolagem: Story = { args: { quantidade: 4 } }

/** Sem rótulo: cabeçalho pequeno, como o "Comece por aqui" antigo. */
export const SemRotulo: Story = {
  args: { rotulo: undefined, titulo: "Comece por aqui", descricao: undefined },
}

export const ComBanner: Story = {
  args: {
    banner: (
      <div className="site-container mb-8">
        <div
          className="relative aspect-[3/1] max-h-72 w-full overflow-hidden rounded-sm sm:aspect-[4/1]"
          style={{ background: "linear-gradient(90deg, var(--color-bomi), var(--color-azulfrio))" }}
        />
      </div>
    ),
  },
}

export const Livro: Story = {
  args: { idTitulo: "secao-livro", rotulo: "Livro", titulo: "A História de Temiku", descricao: "Doze capítulos e um epílogo.", quantidade: 9 },
  render: ({ quantidade, ...args }) => (
    <div className="py-10">
      <Carrossel {...args}>
        {CATALOGO.livro.slice(0, quantidade + 4).map((o) => (
          <Card key={o.slug} obra={o} rotulo={o.tipo === "epilogo" ? "Epílogo" : `Capítulo ${o.slug.split("/")[1]}`} />
        ))}
      </Carrossel>
    </div>
  ),
}

/** Viewport de celular: 1 card e a espiada do próximo, sem setas. */
export const Mobile: Story = { globals: { viewport: { value: "mobile1", isRotated: false } } }
