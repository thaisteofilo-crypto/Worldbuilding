import type { Meta, StoryObj } from "@storybook/nextjs-vite"
import { fn } from "storybook/test"

import { BuscaCampo } from "@/components/busca/busca-campo"
import { RESPOSTA_BOMI } from "./_resposta"
import { comFetch } from "./_fetch"

/*
 * Campo combobox da busca, com os estados que a leitora vê (SB-01):
 * vazio, abaixo do mínimo, carregando, sem resultado, com resultados e erro
 * com "Tentar de novo". As respostas são simuladas (sem /api/search).
 * A consulta fica na sessão da aba: voltar à página devolve o campo preenchido.
 * Input em 16px (sem zoom no iOS), botão de limpar redondo com `.press`.
 */
const meta = {
  title: "Busca/BuscaCampo",
  component: BuscaCampo,
  args: { rotulo: "Buscar no Korú", autoFocus: false, inicial: "", aoEscolher: fn() },
  // Todas as stories têm o mesmo endereço (iframe.html): a consulta salva de uma não vaza para a outra.
  beforeEach: () => window.sessionStorage.clear(),
  decorators: [
    (Story) => (
      <div className="max-w-xl">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof BuscaCampo>
export default meta
type Story = StoryObj<typeof meta>

export const Vazio: Story = {}
export const RotuloDoMundo: Story = { args: { rotulo: "Buscar no Mundo" } }
/** Uma letra só: abaixo do mínimo, nada é buscado (só o botão de limpar aparece). */
export const AbaixoDoMinimo: Story = { args: { inicial: "O" } }
/** Esperando a resposta: esqueleto no lugar da lista. Depois de 3 s vira
 * uma frase humana; depois de 15 s, erro com "Tentar de novo" (MUN-06, HEU-02). */
export const Carregando: Story = { args: { inicial: "Temiku" }, beforeEach: comFetch("nunca") }
/** Resultados agrupados (Livro, Contos, Mundo). */
export const ComResultados: Story = { args: { inicial: "bomi veh" }, beforeEach: comFetch({ json: RESPOSTA_BOMI }) }
/** Nada encontrado: uma frase com sugestão. */
export const SemResultado: Story = {
  args: { inicial: "xyzw" },
  beforeEach: comFetch({ json: { consulta: "xyzw", grupos: [] } }),
}
/** API fora do ar: mensagem humana e "Tentar de novo" (HEU-01). */
export const Erro: Story = { args: { inicial: "Oruku" }, beforeEach: comFetch("erro") }
