import type { Meta, StoryObj } from "@storybook/nextjs-vite"

import { PublicarControle } from "@/components/admin/publicar-controle"
import { comToaster } from "./_amostras"

/*
 * Publicação no cabeçalho da página do texto (ADM-02, ADM-05, HEU-03): o
 * estado, uma linha pequena ("Salvo") e 1 botão, à direita, como no Google
 * Docs. Sem barra flutuante no rodapé. "Agendar" traz sugestões de 1 toque
 * ("Amanhã, 9h") e confirma com rótulo humano. Em Arquivado, "Excluir para
 * sempre" tem fio coral (perigo), nunca tracejado (que é o desabilitado).
 * 2026-11-04: estado + 1 botão no cabeçalho (Publicar ou Opções); toda troca volta com Desfazer; "Publicando…" na hora (HEU-01).
 * R6 (FLX-02): com `corpo`, "Publicar agora" deixa o painel aberto no passo
 * "Levar para o Substack" (copiar o texto pronto com o link marcado). A
 * barra ocupa a largura toda: estado à esquerda, botão à direita.
 * R6 rodada 2 (HEU-14, HIE-01): no ar/arquivado, a primária é "Ver como
 * leitora" e "Mudar estado" (secundária) abre o resto; nunca "Opções".
 * `publicouInicial` abre o painel já no passo do Substack (sem servidor no
 * Storybook, "Publicar agora" não salva), para verificar o passo à vista.
 */
const meta = {
  title: "Admin/PublicarControle",
  component: PublicarControle,
  decorators: [comToaster, (Story) => <div style={{ padding: 16 }}><Story /></div>],
  args: {
    slug: "conto-amara",
    titulo: "Amara, o azul que ficou",
    href: "/contos/amara",
    estado: "rascunho",
    publicarEm: null,
    canonico: true,
    onEstado: () => {},
  },
} satisfies Meta<typeof PublicarControle>
export default meta
type Story = StoryObj<typeof meta>

export const Rascunho: Story = {}
export const ComSalvo: Story = { args: { aviso: <span className="text-ui text-ink-muted">Salvo</span> } }
const CORPO = () => "A luz desceu do teto do Akwu devagar. Temiku encostou a testa na pedra."
/** Com o corpo do texto: depois de publicar, o passo do Substack aparece no mesmo painel (aqui já aberto nele). */
export const ComPassoSubstack: Story = { args: { estado: "no_ar", corpo: CORPO, publicouInicial: true } }
/** O mesmo passo com o endereço do Substack vindo de Conexões: "Copiar texto e abrir o Substack". */
export const ComPassoSubstackEndereco: Story = {
  args: { estado: "no_ar", corpo: CORPO, publicouInicial: true, substack: "https://koru.substack.com" },
}
/** Antes de publicar, com o corpo: "Publicar agora" leva ao passo do Substack (no app; no Storybook não há servidor). */
export const RascunhoComCorpo: Story = { args: { corpo: CORPO } }
/** Vindo de "Agendar" na lista: a folha abre já no agendamento (tarefa 17). */
export const Agendando: Story = { args: { abrirAgendando: true } }
export const Agendado: Story = { args: { estado: "agendado", publicarEm: "2026-11-04T12:00:00.000Z" } }
export const NoAr: Story = { args: { estado: "no_ar" } }
export const Arquivado: Story = { args: { estado: "arquivado", canonico: false } }
