import type { Meta, StoryObj } from "@storybook/nextjs-vite"

import { PersonagensAgrupados, type GrupoPersonagens } from "@/components/home/personagens-agrupados"
import { CORES_PERSONAGEM } from "@/lib/characters"

/*
 * Personagens da home (R6: PAR-06, HIE-02, TIP-01): as 9 fichas agrupadas
 * pelo tipo do conto, cada grupo com rótulo, na ordem de leitura dos contos.
 * Grade (não carrossel): 1 toque até qualquer ficha. Vão interno ≤ metade
 * do vão entre grupos.
 */
const card = (slug: keyof typeof CORES_PERSONAGEM, nome: string) => ({
  chave: `personagens/${slug}`,
  href: `/personagens/${slug}`,
  nome,
  cor: CORES_PERSONAGEM[slug].dot,
  imagem: null,
})

const GRUPOS: GrupoPersonagens[] = [
  { chave: "origem", rotulo: "Contos de origem", cards: [card("amara", "Amara"), card("oruku", "Oruku"), card("temiku", "Temiku"), card("kairo", "Kairo")] },
  { chave: "contexto", rotulo: "Contos de contexto", cards: [card("beku", "Beku"), card("obaru", "Obaru"), card("kemdi", "Kemdi"), card("temi", "Temi")] },
  { chave: "especial", rotulo: "Conto especial", cards: [card("orike", "Orike")] },
]

const meta = {
  title: "Home/PersonagensAgrupados",
  component: PersonagensAgrupados,
  parameters: { layout: "fullscreen" },
  args: {
    grupos: GRUPOS,
    rotulo: "Personagens",
    titulo: "Os seres de Korú",
    descricao:
      "Os personagens são as ressonâncias do mundo. Amara, Oruku, Temiku, Beku: cada um carrega uma frequência, uma falha, um eco. Conheça-os antes de entrar nas histórias.",
  },
  decorators: [(Story) => <div className="pb-16">{Story()}</div>],
} satisfies Meta<typeof PersonagensAgrupados>
export default meta
type Story = StoryObj<typeof meta>

export const NoveFichas: Story = { name: "As 9 fichas em 3 grupos" }

export const Celular: Story = {
  name: "Celular (390)",
  decorators: [(Story) => <div style={{ width: 390 }}>{Story()}</div>],
}

export const SemContexto: Story = {
  name: "Grupo vazio some (só origem e especial)",
  args: { grupos: [GRUPOS[0], { ...GRUPOS[1], cards: [] }, GRUPOS[2]] },
}
