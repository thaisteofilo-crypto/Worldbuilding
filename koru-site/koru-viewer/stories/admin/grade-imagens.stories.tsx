import type { Meta, StoryObj } from "@storybook/nextjs-vite"

import { GradeImagens } from "@/components/admin/grade-imagens"
import { CORES_OBRA, CORES_PERSONAGEM } from "@/lib/characters"
import { comToaster, imagemExemplo } from "./_amostras"

/* Escolher arquivo / Remover chamam /api/admin/imagens: no Storybook o aviso mostra o erro. */
const CAPAS = [
  { chave: "contos/amara", titulo: "Amara", cores: CORES_PERSONAGEM.amara.capa, url: imagemExemplo("#9fb7c9", "#3d3a52") },
  { chave: "contos/oruku", titulo: "Oruku", cores: CORES_PERSONAGEM.oruku.capa, url: null },
  { chave: "contos/beku", titulo: "Beku", cores: CORES_PERSONAGEM.beku.capa, url: null },
  { chave: "livro/01", titulo: "Capítulo 1", cores: CORES_OBRA.livro, url: imagemExemplo("#e7c873", "#b9a7d6") },
  { chave: "mundo", titulo: "Mundo", cores: CORES_OBRA.mundo, url: null },
]

const meta = {
  title: "Admin/GradeImagens",
  component: GradeImagens,
  decorators: [comToaster],
  args: { uso: "capa", itens: CAPAS, permitirNova: false },
  argTypes: { uso: { control: "inline-radio", options: ["capa", "personagem", "home", "galeria"] } },
} satisfies Meta<typeof GradeImagens>
export default meta
type Story = StoryObj<typeof meta>

export const Capas: Story = {}
export const SemNenhumaImagem: Story = { args: { itens: CAPAS.map((c) => ({ ...c, url: null })) } }
export const GaleriaComNova: Story = {
  args: {
    uso: "galeria",
    permitirNova: true,
    itens: [
      { chave: "cena-akwu", titulo: "O teto do Akwu", cores: CORES_OBRA.livro, url: imagemExemplo("#e7c873", "#2b2b2b") },
      { chave: "cena-campo", titulo: "O campo", cores: CORES_OBRA.mundo, url: null },
    ],
  },
}
export const EspacosComDescricao: Story = {
  args: {
    uso: "home",
    itens: [
      { chave: "slot-entrar", titulo: "Tela de entrar", cores: CORES_OBRA.mundo, url: imagemExemplo("#b9a7d6", "#20323a"), alt: "Temiku de perfil, chifres contra a luz lilás" },
      { chave: "slot-vazio", titulo: "Aviso de vazio", cores: CORES_OBRA.biblia, url: null, alt: "" },
    ],
  },
}

/* ADM-03: com mais de 12 capas aparece a busca pelo título no topo (encurta a rolagem no celular). */
export const ComBusca: Story = {
  args: {
    itens: Array.from({ length: 18 }, (_, i) => ({
      ...CAPAS[i % CAPAS.length],
      chave: `${CAPAS[i % CAPAS.length].chave}-${i}`,
      titulo: i < CAPAS.length ? CAPAS[i].titulo : `Capítulo ${i}`,
    })),
  },
}
