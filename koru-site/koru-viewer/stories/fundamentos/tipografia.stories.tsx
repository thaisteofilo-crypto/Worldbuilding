import type { Meta, StoryObj } from "@storybook/nextjs-vite"

/*
 * Tipografia (R6, TIP-01..03). Duas famílias: Inter Tight 300 nos títulos
 * (font-display) e Hanken Grotesk no texto e na interface (font-sans).
 * Sete tamanhos, os tokens --text-leitura-* de app/globals.css, fluidos
 * entre 390 e 1440px. Os tokens gerais (text-ui, text-caption, text-obra,
 * text-read, text-marca, text-title) apontam para esta escala.
 */
const ESCALA: { token: string; classe: string; papel: string; valores: string }[] = [
  { token: "text-leitura-titulo", classe: "font-display font-light text-leitura-titulo", papel: "h1 da página", valores: "40 → 64" },
  { token: "text-leitura-secao", classe: "font-display font-light text-leitura-secao", papel: "h2 de seção", valores: "28 → 40" },
  { token: "text-leitura-sub", classe: "font-sans font-semibold text-leitura-sub", papel: "h3 (e marca do topo)", valores: "21 → 26" },
  { token: "text-leitura-lede", classe: "font-sans text-leitura-lede", papel: "Lede, frase do fim, título de obra", valores: "20 → 24" },
  { token: "text-leitura", classe: "font-sans text-leitura", papel: "Corpo de leitura (entrelinha 1.6)", valores: "18 → 21" },
  { token: "text-leitura-nota", classe: "font-sans text-leitura-nota", papel: "Remissão, tabela, interface (text-ui)", valores: "15 → 16" },
  { token: "text-leitura-rotulo", classe: "text-leitura-rotulo", papel: "Rótulo em caixa alta (todo o site)", valores: "12 → 13" },
]

const AMOSTRA = "Korú lembra o que tocou a testa"

function Escala() {
  return (
    <div className="flex flex-col gap-10">
      {ESCALA.map((e) => (
        <div key={e.token} className="flex flex-col gap-2 border-b border-mist-200 pb-6">
          <p className="font-sans text-caption">
            {e.token} · {e.valores}px · {e.papel} · <code>{e.classe}</code>
          </p>
          <p className={e.classe}>{AMOSTRA}</p>
        </div>
      ))}
    </div>
  )
}

const PESOS = [300, 400, 600, 700]

function Pesos() {
  return (
    <div className="flex flex-col gap-3">
      {PESOS.map((p) => (
        <p key={p} className="font-sans text-leitura-lede" style={{ fontWeight: p }}>
          {p} · Temiku segura a luz azul-fria
        </p>
      ))}
    </div>
  )
}

function Leitura() {
  return (
    <article className="max-w-[42rem]">
      <p className="text-leitura-rotulo">Conto de origem</p>
      <h1 className="mt-3 font-display text-leitura-titulo font-light">Amara</h1>
      <p className="mt-4 font-sans text-leitura-lede">A graça de receber o que ninguém ensinou</p>
      <h2 className="mt-10 font-display text-leitura-secao font-light">A escuta</h2>
      <p className="mt-4 font-sans text-leitura">
        O campo. O céu. A luz desceu do teto do Akwu e os Ariku a espalharam pelos lados, devagar, como quem
        devolve uma coisa emprestada.
      </p>
      <h3 className="mt-12 font-sans text-leitura-sub font-semibold">O que o Bomi Veh guarda</h3>
      <p className="mt-3 font-sans text-leitura">Ela encostou a testa na pedra e esperou. (A pedra também esperava.)</p>
      <p className="mt-4 font-sans text-leitura-nota">→ Ver Parte 03, Ecossistema.</p>
    </article>
  )
}

const meta = { title: "Fundamentos/Tipografia" } satisfies Meta
export default meta
type Story = StoryObj<typeof meta>

export const EscalaTipografica: Story = { name: "Escala de leitura (7 tamanhos)", render: () => <Escala /> }
export const PesosUsados: Story = { name: "Pesos em uso", render: () => <Pesos /> }
export const TextoDeLeitura: Story = { name: "Hierarquia de leitura", render: () => <Leitura /> }
