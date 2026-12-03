import type { Meta, StoryObj } from "@storybook/nextjs-vite"

import { Abas, abasSite } from "@/components/admin/abas"

/*
 * R6 rodada 2 (HIE-03, ADM-12, PAR-04): Site tem 4 abas com o mesmo rótulo
 * em qualquer largura (Imagens · Textos · Perguntas, com contador · Contas);
 * sem margem negativa. O menu "Site" leva a /admin/arquivo, que abre a aba
 * Imagens (/admin/arquivo/imagens): menu e aba nunca têm o mesmo endereço.
 */
const meta = {
  title: "Admin/Abas",
  component: Abas,
  args: { itens: abasSite(2), atual: "/admin/arquivo/imagens", rotulo: "Partes do site", encaixar: true },
} satisfies Meta<typeof Abas>
export default meta
type Story = StoryObj<typeof meta>

export const Site: Story = {}
/** Sub-tela de Imagens (ver no site): a aba Imagens continua marcada. */
export const SiteAoVivo: Story = { args: { atual: "/admin/arquivo/ao-vivo" } }
export const SitePerguntasSemEspera: Story = { args: { itens: abasSite(0), atual: "/admin/arquivo/conversas" } }
/** Contas (quem criou conta): aba própria, marcada (antes a tela ficava sem aba atual). */
export const SiteContas: Story = { args: { atual: "/admin/arquivo/cadastros" } }
export const SiteCelular: Story = { globals: { viewport: { value: "mobile1", isRotated: false } } }

/** Ver no site: as 2 páginas que têm imagem hoje. */
export const PaginasDoSite: Story = {
  args: {
    rotulo: "Páginas do site",
    encaixar: true,
    atual: "/admin/arquivo/ao-vivo",
    itens: [
      { href: "/admin/arquivo/ao-vivo", titulo: "Página inicial" },
      { href: "/admin/arquivo/ao-vivo?pagina=outras", titulo: "Outras telas" },
    ],
  },
  globals: { viewport: { value: "mobile1", isRotated: false } },
}
