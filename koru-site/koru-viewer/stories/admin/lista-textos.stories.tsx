import type { Meta, StoryObj } from "@storybook/nextjs-vite"

import type { TextoAdmin } from "@/app/admin/_lib/textos"
import { ListaTextos } from "@/components/admin/lista-textos"
import { comToaster } from "./_amostras"

/*
 * R6 (FLX-02, HIE-02, PAR-03): plano de lançamento. 3 etapas recolhíveis na
 * ordem 1 · Bíblia do Mundo, 2 · Contos, 3 · Livro, com o estado no rótulo
 * ("9 partes · 7 no ar · 2 rascunhos"); cada linha mostra posição, título e
 * estado (com horário quando agendado) e tem 1 controle só (abrir).
 */
const t = (slug: string, titulo: string, estado: TextoAdmin["estado"], extra: Partial<TextoAdmin> = {}): TextoAdmin => ({
  slug,
  titulo,
  tipo: "conto",
  personagem: null,
  estado,
  publicarEm: null,
  href: `/contos/${slug}`,
  caminho: null,
  cores: ["var(--color-oru)", "var(--color-temu)"],
  canonico: true,
  ...extra,
})

const TEXTOS: TextoAdmin[] = [
  t("biblia/parte-00-visao-geral", "Visão geral", "no_ar", { tipo: "biblia", href: "/biblia/parte-00-visao-geral", ordem: 0 }),
  t("biblia/parte-01-fisica", "Física e cosmologia", "no_ar", { tipo: "biblia", href: "/biblia/parte-01-fisica", ordem: 1 }),
  t("biblia/parte-02-ecologia", "Ecologia da memória", "rascunho", { tipo: "biblia", href: "/biblia/parte-02-ecologia", ordem: 2 }),
  t("rascunho-manhas", "Manhãs", "rascunho", { canonico: false, ordem: 1000 }),
  t("conto-beku", "Beku e a luz dourada", "agendado", { personagem: "beku", publicarEm: "2026-11-04T12:00:00.000Z" }),
  t("conto-amara", "Amara, o azul que ficou", "no_ar", { personagem: "amara" }),
  t("conto-oruku", "Oruku, passagem presa", "no_ar", { personagem: "oruku" }),
  t("livro/01", "O teto que lembra", "no_ar", { tipo: "capitulo", href: "/livro/01" }),
  t("antigo", "Esboço antigo", "arquivado", { canonico: false }),
]

/* A11Y-07 (2026-11-04): a legenda nomeia a personagem ("Conto · Amara"); a bolinha não é a única pista. <details> com DETALHES_SUAVE. */
const meta = {
  title: "Admin/ListaTextos",
  component: ListaTextos,
  decorators: [comToaster],
  args: { textos: TEXTOS },
} satisfies Meta<typeof ListaTextos>
export default meta
type Story = StoryObj<typeof meta>

/** R6 rodada 2 (BP-01, A11Y-12): as 3 etapas abrem já abertas, cada texto alcançável por Tab; arquivados recolhidos. */
export const Padrao: Story = {}
/** Recolher uma etapa continua a 1 toque: aqui Contos e Livro recolhidos, só a Bíblia aberta. */
export const BibliaAberta: Story = {
  play: async ({ canvasElement }) => {
    for (const g of ["contos", "livro"]) canvasElement.querySelector<HTMLDetailsElement>(`details[data-grupo="${g}"]`)?.removeAttribute("open")
  },
}
export const TodosNoAr: Story = { args: { textos: TEXTOS.filter((x) => x.estado === "no_ar") } }
export const Vazia: Story = { args: { textos: [] } }
