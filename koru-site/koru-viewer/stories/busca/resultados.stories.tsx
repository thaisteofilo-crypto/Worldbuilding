import type { Meta, StoryObj } from "@storybook/nextjs-vite"
import { fn } from "storybook/test"

import { Resultados } from "@/components/busca/resultados"
import { RESPOSTA_BOMI } from "./_resposta"

/* Listbox agrupada (Mundo · Livro · Contos) com a bolinha de cor e o trecho marcado. */
const meta = {
  title: "Busca/Resultados",
  component: Resultados,
  args: {
    idLista: "busca-lista",
    resposta: RESPOSTA_BOMI,
    ativo: -1,
    idOpcao: (i: number) => `busca-opcao-${i}`,
    aoApontar: fn(),
    aoEscolher: fn(),
  },
  argTypes: { ativo: { control: { type: "number", min: -1, max: 3 } } },
  decorators: [
    (Story) => (
      <div className="max-w-xl overflow-hidden rounded-md border border-ink bg-paper">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof Resultados>
export default meta
type Story = StoryObj<typeof meta>

export const Padrao: Story = {}
/** Item ativo pelas setas (aria-activedescendant). */
export const ComItemAtivo: Story = { args: { ativo: 1 } }
/** Um grupo só. */
export const UmGrupo: Story = {
  args: { resposta: { ...RESPOSTA_BOMI, grupos: RESPOSTA_BOMI.grupos.slice(0, 1) } },
}
