import type { Meta, StoryObj } from "@storybook/nextjs-vite"

import { SiteHeader } from "@/components/nav/site-header"

/*
 * Um cabeçalho só (NAV-01, MUN-06): no desktop, marca, Bíblia · Contos ·
 * Livro · Perguntas (R6, FLX-01: Contos e Livro só quando há algo no ar;
 * Contos leva ao passo "Contos" da home, /#contos) e a conta (sem "Buscar": a busca abre por "/" ou Ctrl+K, NAV-01);
 * no celular, menu, marca e conta. Item ativo em negrito 700 sobre o chip.
 * "Entrar" é a variante secundária do Button, nunca preta (IDV-04, UI-02);
 * abaixo de 640px vira círculo de conta. Some em
 * /entrar. Na
 * leitura ("compacto") o desktop também fica com menu, marca e conta
 * (LEI-05: ≤ 3 controles) e o cabeçalho some ao rolar para baixo e volta ao
 * rolar para cima, em 200ms na curva de gaveta (igual ao cromo da leitura).
 * 2026-11-04 (rodada 4, F2): só o translate anima; a opacidade saiu da
 * transição (IDV-03).
 */

const meta = {
  title: "Nav/SiteHeader",
  component: SiteHeader,
  args: { modo: "padrao" },
  argTypes: { modo: { control: "inline-radio", options: ["padrao", "compacto"] } },
  parameters: { layout: "fullscreen", nextjs: { navigation: { pathname: "/personagens/amara" } } },
  decorators: [(Story) => <div style={{ ["--header-h" as string]: "64px" }}>{Story()}</div>],
} satisfies Meta<typeof SiteHeader>
export default meta
type Story = StoryObj<typeof meta>

export const Padrao: Story = { name: "Padrão (ficha de personagem)" }
/** FLX-01: só a Bíblia saiu; Contos e Livro não aparecem. */
export const SoABiblia: Story = {
  name: "Só a Bíblia no ar (lançamento 1)",
  args: { portas: { contos: false, livro: null } },
}
/** PAR-04: na home a primeira dobra já é o caminho Bíblia → Contos → Livro; o topo fica compacto. */
export const NaHome: Story = {
  name: "Na home (compacto pela rota /)",
  args: { modo: undefined },
  parameters: { nextjs: { navigation: { pathname: "/" } } },
}
/** PAR-02: /mundo é página de leitura; compacto e some ao rolar. */
export const NoMundo: Story = {
  name: "Em /mundo (compacto pela rota)",
  args: { modo: undefined },
  parameters: { nextjs: { navigation: { pathname: "/mundo" } } },
}
export const Compacto: Story = {
  name: "Leitura (menu, marca, conta)",
  args: { modo: "compacto" },
  parameters: { nextjs: { navigation: { pathname: "/contos/amara" } } },
}
/** Leitura, depois de rolar para baixo: o cabeçalho sobe por translate, sem esmaecer (evento koru:cromo). */
export const OcultoAoRolar: Story = {
  name: "Leitura, oculto ao rolar",
  args: { modo: "compacto" },
  parameters: { nextjs: { navigation: { pathname: "/livro/01" } } },
  play: async () => {
    await new Promise((r) => setTimeout(r, 300))
    window.dispatchEvent(new CustomEvent("koru:cromo", { detail: { visivel: false } }))
  },
}
export const Celular: Story = {
  name: "Celular (menu, marca, conta)",
  parameters: { viewport: { defaultViewport: "mobile1" } },
  decorators: [(Story) => <div style={{ width: 390 }}>{Story()}</div>],
}
export const NaTelaDeEntrar: Story = {
  name: "Em /entrar (sem o Entrar do cabeçalho)",
  parameters: { nextjs: { navigation: { pathname: "/entrar" } } },
}
export const PelaRota: Story = {
  name: "Sem modo (decide pela rota /livro/01)",
  args: { modo: undefined },
  parameters: { nextjs: { navigation: { pathname: "/livro/01" } } },
}
