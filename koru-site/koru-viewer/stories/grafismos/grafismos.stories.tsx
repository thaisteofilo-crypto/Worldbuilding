import type { Meta, StoryObj } from "@storybook/nextjs-vite"

import { ESTILOS, gerarGrafismo, type EstiloFaixas } from "@/lib/grafismo/faixas"
import { CHAVES_GRAFISMO, PARES_MARCA } from "@/lib/grafismo/mapa"

/*
 * Grafismos Doppler (lib/grafismo/faixas.ts). No site o SVG chega pela rota
 * /grafismo/<chave>.svg (components/koru/grafismo-doppler.tsx); aqui o mesmo
 * gerador roda direto no navegador, então o desenho é idêntico.
 */

function Grafismo({
  slug,
  estilo,
  semente,
  proporcao = 1,
  grao = true,
  par,
  className = "",
}: {
  slug: string
  estilo?: EstiloFaixas
  semente?: number
  proporcao?: number
  grao?: boolean
  par?: number
  className?: string
}) {
  const { svg } = gerarGrafismo({
    slug,
    estilo,
    semente,
    proporcao,
    grao,
    poeira: grao,
    cores: par === undefined ? undefined : PARES_MARCA[par % PARES_MARCA.length],
  })
  return (
    <div
      className={`overflow-hidden rounded-md [&>svg]:block [&>svg]:size-full ${className}`}
      style={{ aspectRatio: String(proporcao) }}
      dangerouslySetInnerHTML={{ __html: svg }}
    />
  )
}

function Legenda({ children }: { children: React.ReactNode }) {
  return <p className="mt-2 font-mono text-caption text-ink-soft">{children}</p>
}

const SECOES = ["livro", "contos", "personagens", "biblia", "mundo"] as const

function CatalogoGrade() {
  return (
    <div className="flex flex-col gap-12">
      {SECOES.map((secao) => (
        <section key={secao}>
          <h2 className="mb-4 font-display text-section font-extrabold capitalize">{secao}</h2>
          <div className="grid grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-5">
            {CHAVES_GRAFISMO.filter((c) => c.split("/")[0] === secao).map((c) => (
              <figure key={c}>
                <Grafismo slug={c} />
                <Legenda>
                  {c} · {gerarGrafismo({ slug: c }).estilo}
                </Legenda>
              </figure>
            ))}
          </div>
        </section>
      ))}
    </div>
  )
}

function Estilos({ slug }: { slug: string }) {
  return (
    <div className="grid grid-cols-2 gap-5 lg:grid-cols-3">
      {ESTILOS.map((e) => (
        <figure key={e}>
          <Grafismo slug={slug} estilo={e} proporcao={1.5} />
          <Legenda>{e}</Legenda>
        </figure>
      ))}
    </div>
  )
}

function Pares({ slug }: { slug: string }) {
  return (
    <div className="grid grid-cols-3 gap-4 sm:grid-cols-4 lg:grid-cols-6">
      {PARES_MARCA.map((p, i) => (
        <figure key={p.join("-")}>
          <Grafismo slug={slug} par={i} />
          <Legenda>{p.join(" → ")}</Legenda>
        </figure>
      ))}
    </div>
  )
}

function ProporcoesGrade({ slug }: { slug: string }) {
  return (
    <div className="flex flex-col gap-6">
      {[
        { r: 4, nome: "faixa 4:1" },
        { r: 2.66, nome: "abertura 2,66:1 (capa de leitura)" },
        { r: 1.5, nome: "3:2" },
      ].map(({ r, nome }) => (
        <figure key={r}>
          <Grafismo slug={slug} proporcao={r} />
          <Legenda>{nome}</Legenda>
        </figure>
      ))}
      <div className="grid grid-cols-3 gap-5">
        {[1, 2 / 3, 0.5].map((r) => (
          <figure key={r}>
            <Grafismo slug={slug} proporcao={r} />
            <Legenda>{r === 1 ? "1:1 (card)" : r === 0.5 ? "1:2" : "2:3 (capa)"}</Legenda>
          </figure>
        ))}
      </div>
    </div>
  )
}

interface PlaygroundArgs {
  slug: string
  estilo: EstiloFaixas | "automático"
  semente: number
  proporcao: number
  grao: boolean
}

const meta = {
  title: "Grafismos/Doppler",
  parameters: { layout: "padded" },
} satisfies Meta
export default meta
type Story = StoryObj<typeof meta>

export const Catalogo: Story = { name: "Catálogo do site", render: () => <CatalogoGrade /> }

export const SeisEstilos: Story = {
  name: "Os seis estilos",
  render: () => <Estilos slug="contos/temiku" />,
}

export const ParesDeCor: Story = {
  name: "Pares de cor da marca",
  render: () => <Pares slug="mundo" />,
}

export const Proporcoes: Story = {
  name: "Proporções",
  render: () => <ProporcoesGrade slug="livro/01" />,
}

export const Playground: StoryObj<PlaygroundArgs> = {
  args: { slug: "contos/amara", estilo: "automático", semente: 0, proporcao: 1.5, grao: true },
  argTypes: {
    slug: { control: "select", options: [...CHAVES_GRAFISMO] },
    estilo: { control: "select", options: ["automático", ...ESTILOS] },
    semente: { control: { type: "range", min: 0, max: 40, step: 1 } },
    proporcao: { control: { type: "range", min: 0.5, max: 4, step: 0.05 } },
    grao: { control: "boolean" },
  },
  render: (a) => (
    <div className="max-w-[900px]">
      <Grafismo
        slug={a.slug}
        estilo={a.estilo === "automático" ? undefined : a.estilo}
        semente={a.semente}
        proporcao={a.proporcao}
        grao={a.grao}
      />
    </div>
  ),
}
