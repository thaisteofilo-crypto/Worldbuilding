import type { Meta, StoryObj } from "@storybook/nextjs-vite"

/* Cores de app/globals.css (@theme static). Raios em Fundamentos/Raios. */
const GRUPOS: { nome: string; cores: string[] }[] = [
  { nome: "Base", cores: ["paper", "ink", "ink-soft", "mist-50", "mist-100", "mist-200"] },
  { nome: "Personagens", cores: ["coral", "pinho", "amarelo", "rosa-palido", "petroleo", "azul"] },
  { nome: "Física do mundo", cores: ["oru", "temu", "bomi", "solido", "azulfrio"] },
]

function Paleta() {
  return (
    <div className="flex flex-col gap-10">
      {GRUPOS.map((g) => (
        <section key={g.nome}>
          <h2 className="mb-4 font-display text-obra font-extrabold">{g.nome}</h2>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
            {g.cores.map((c) => (
              <div key={c} className="flex flex-col gap-2">
                <div className="h-20 rounded-md border border-ink" style={{ background: `var(--color-${c})` }} />
                <code className="font-mono text-caption">--color-{c}</code>
              </div>
            ))}
          </div>
        </section>
      ))}
    </div>
  )
}

const meta = { title: "Fundamentos/Cores" } satisfies Meta
export default meta
type Story = StoryObj<typeof meta>

export const Cores: Story = { render: () => <Paleta /> }
