import type { Meta, StoryObj } from "@storybook/nextjs-vite"

/*
 * Raios de app/globals.css (FORM-01, FORM-02, Emenda 5).
 * - Todo botão é redondo: pílula (rounded-full) ou círculo.
 * - Todo componente com borda ou fundo tem canto: 6px (campo, capa,
 *   esqueleto), 12px (painel, card, diálogo, item aberto), 24px (sheet).
 * - Só faixas de largura total ficam retas; o sheet preso à borda arredonda
 *   só os cantos livres.
 */
const RAIOS = [
  { token: "radius-sm", css: "var(--radius-sm)", px: "6px", uso: "campo, capa, esqueleto, selo de bloco" },
  { token: "radius-md", css: "var(--radius-md)", px: "12px", uso: "painel, card, diálogo, item aberto do acordeão" },
  { token: "radius-lg", css: "var(--radius-lg)", px: "24px", uso: "sheet (só os cantos livres)" },
  { token: "rounded-full", css: "9999px", px: "pílula", uso: "todo botão, segmentado, toast, badge" },
] as const

function Raios() {
  return (
    <div className="grid max-w-4xl grid-cols-2 gap-6 md:grid-cols-4">
      {RAIOS.map((r) => (
        <div key={r.token} className="flex flex-col gap-2">
          <div className="h-24 border border-ink bg-mist-100" style={{ borderRadius: r.css }} />
          <code className="font-mono text-caption">
            {r.token} · {r.px}
          </code>
          <p className="font-sans text-caption">{r.uso}</p>
        </div>
      ))}
    </div>
  )
}

function Botoes() {
  return (
    <div className="flex flex-wrap items-center gap-4">
      <span className="inline-flex h-12 items-center rounded-full bg-ink px-5 font-sans text-ui text-paper">Pílula</span>
      <span className="inline-flex size-12 items-center justify-center rounded-full border border-ink bg-mist-100 font-sans text-ui">
        ○
      </span>
      <p className="font-sans text-caption">Nunca quadrado nem retangular, em nenhum estado.</p>
    </div>
  )
}

function Sheets() {
  return (
    <div className="grid max-w-3xl grid-cols-2 gap-6">
      <div className="relative h-48 overflow-hidden rounded-md border border-mist-200 bg-mist-50">
        <div className="absolute inset-x-0 bottom-0 h-28 rounded-t-lg bg-paper shadow-sheet" />
        <code className="absolute left-3 top-3 font-mono text-caption">side=&quot;bottom&quot; · rounded-t-lg</code>
      </div>
      <div className="relative h-48 overflow-hidden rounded-md border border-mist-200 bg-mist-50">
        <div className="absolute inset-y-0 right-0 w-28 rounded-l-lg bg-paper shadow-sheet" />
        <code className="absolute left-3 top-3 font-mono text-caption">side=&quot;right&quot; · rounded-l-lg</code>
      </div>
    </div>
  )
}

/* Peças nativas sem raio próprio: a base de globals.css dá o canto, então o
   contorno de foco (2px, folga de 2px) nunca desenha um retângulo. Use Tab. */
function FocoNativo() {
  return (
    <div className="flex flex-wrap items-center gap-6 font-sans text-ui">
      <a href="#raios" className="underline underline-offset-4">
        Link de texto (6px)
      </a>
      <details>
        <summary className="cursor-pointer px-1">Ver em tabela (6px)</summary>
        <p className="pt-2 text-caption">Conteúdo.</p>
      </details>
      <label className="inline-flex items-center gap-2">
        <input type="checkbox" defaultChecked /> Checkbox (4px)
      </label>
      <label className="inline-flex items-center gap-2">
        <input type="radio" name="raio-exemplo" defaultChecked /> Rádio (círculo)
      </label>
    </div>
  )
}

const meta = { title: "Fundamentos/Raios", parameters: { layout: "padded" } } satisfies Meta
export default meta
type Story = StoryObj<typeof meta>

export const Tokens: Story = { name: "Raios", render: () => <Raios /> }
export const BotoesRedondos: Story = { name: "Botões: pílula ou círculo", render: () => <Botoes /> }
export const CantosLivres: Story = { name: "Sheet: só os cantos livres", render: () => <Sheets /> }
export const FocoEmPecasNativas: Story = { name: "Foco em peças nativas", render: () => <FocoNativo /> }
