import type { Meta, StoryObj } from "@storybook/nextjs-vite"

import { expect, userEvent, within } from "storybook/test"

import { Documento } from "@/components/admin/documento"
import { CATALOGO } from "@/lib/navigation"
import { comToaster } from "./_amostras"

/*
 * Página do texto no admin (R6: ADM-11, PAR-03, PAR-04, FLX-02): barra presa
 * só com o estado ("Rascunho · Salvo") e Publicar; abas Texto | Áudio |
 * Divulgar (uma por vez, ?parte=) e o link "Leituras desta obra" quando o
 * texto está no ar. Voltar ao painel é o item "Escrever" do menu. Ao
 * publicar, o mesmo painel mostra "Levar para o Substack". No Storybook o
 * salvamento não chega ao servidor.
 */
const obra = CATALOGO.contos.find((o) => o.slug === "contos/amara") ?? null

const meta = {
  title: "Admin/Documento",
  component: Documento,
  parameters: { layout: "fullscreen" },
  decorators: [comToaster, (Story) => <div className="site-container py-8"><Story /></div>],
  args: {
    slug: "contos/amara",
    titulo: "Amara, o azul que ficou",
    corpo: "A luz desceu do teto do Akwu devagar.\n\nTemiku encostou a testa na pedra. Fria.\n\nO Bomi Veh pulsava lilás sob os cascos.",
    tipo: "conto",
    href: "/contos/amara",
    estado: "rascunho",
    publicarEm: null,
    canonico: true,
    obra,
    audio: null,
  },
} satisfies Meta<typeof Documento>
export default meta
type Story = StoryObj<typeof meta>

export const Rascunho: Story = {}
/** No ar: a primária é "Ver como leitora"; "Mudar estado" (secundária) abre Agendar, Tirar do ar e Arquivar (HEU-14). */
export const NoAr: Story = { args: { estado: "no_ar" } }
/** Parte da Bíblia: o rótulo do campo é "Título da parte" (o título é o h1 da página, HIE-01). */
export const ParteDaBiblia: Story = { args: { tipo: "biblia", slug: "biblia/parte-00", titulo: "Parte 0 · Fundação", href: "/biblia/parte-00" } }
/** Divulgar com o endereço do Substack vindo de Conexões. */
export const DivulgarComSubstack: Story = { args: { parte: "divulgar", estado: "no_ar", substack: "https://koru.substack.com" } }
/** Vindo de "Agendar" na lista: a barra abre já no agendamento. */
export const Agendando: Story = { args: { abrirAgendando: true } }
export const AbaAudio: Story = { args: { parte: "audio" } }
/** Divulgar: peça do Instagram (Gerar post) e "Levar para o Substack". */
export const AbaDivulgar: Story = { args: { parte: "divulgar", estado: "no_ar" } }
/** As abas trocam com clique e com as setas (role=tablist). */
export const TrocaDeAba: Story = {
  play: async ({ canvasElement }) => {
    const tela = within(canvasElement)
    await userEvent.click(await tela.findByRole("tab", { name: "Divulgar" }))
    await expect(await tela.findByRole("heading", { name: "Levar para o Substack" })).toBeInTheDocument()
  },
}
export const Celular: Story = { globals: { viewport: { value: "mobile1", isRotated: false } } }
