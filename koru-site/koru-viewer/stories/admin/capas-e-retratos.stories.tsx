import type { Meta, StoryObj } from "@storybook/nextjs-vite"

import { CapasERetratos } from "@/components/admin/capas-e-retratos"
import { CORES_OBRA, CORES_PERSONAGEM } from "@/lib/characters"
import { comToaster, imagemExemplo } from "./_amostras"

/*
 * Site → Imagens → Capas e retratos (R6: PAR-03, HIE-02, HEU-11). Dois grupos
 * recolhidos (1 controle à vista cada); as capas abrem agrupadas na ordem do
 * plano (Bíblia, Contos, Livro). `abrir` vem de ?abrir=capas|retratos (os
 * endereços antigos /admin/arquivo/imagens/<uso>). Vazio sempre com a
 * próxima ação (um link).
 */
const CAPAS = [
  { chave: "biblia-parte-00", titulo: "Parte 0", cores: CORES_OBRA.biblia, url: imagemExemplo("#b9a7d6", "#20323a") },
  { chave: "contos-amara", titulo: "Amara", cores: CORES_PERSONAGEM.amara.capa, url: imagemExemplo("#9fb7c9", "#3d3a52") },
  { chave: "contos-oruku", titulo: "Oruku", cores: CORES_PERSONAGEM.oruku.capa, url: null },
  { chave: "livro-01", titulo: "Capítulo 1", cores: CORES_OBRA.livro, url: imagemExemplo("#e7c873", "#b9a7d6") },
]
const RETRATOS = [
  { chave: "amara", titulo: "Amara", cores: CORES_PERSONAGEM.amara.capa, url: imagemExemplo("#9fb7c9", "#3d3a52") },
  { chave: "oruku", titulo: "Oruku", cores: CORES_PERSONAGEM.oruku.capa, url: null },
]

const meta = {
  title: "Admin/CapasERetratos",
  component: CapasERetratos,
  decorators: [comToaster],
  args: { capas: CAPAS, retratos: RETRATOS },
  argTypes: { abrir: { control: "inline-radio", options: [undefined, "capas", "retratos"] } },
} satisfies Meta<typeof CapasERetratos>
export default meta
type Story = StoryObj<typeof meta>

/** Os dois grupos recolhidos, com o resumo no rótulo. */
export const Recolhidos: Story = {}
/** Vindo de /admin/arquivo/imagens/capa: o grupo das capas já aberto. */
export const CapasAbertas: Story = { args: { abrir: "capas" } }
/** Vindo de /admin/arquivo/imagens/personagem: os retratos já abertos. */
export const RetratosAbertos: Story = { args: { abrir: "retratos" } }
/** Vazio com a próxima ação: escrever um texto novo / ver os contos no plano. */
export const Vazios: Story = { args: { capas: [], retratos: [], abrir: "capas" } }
