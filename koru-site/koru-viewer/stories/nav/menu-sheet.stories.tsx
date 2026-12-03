import type { Meta, StoryObj } from "@storybook/nextjs-vite"
import { ListIcon } from "@phosphor-icons/react"

import { MenuSheet } from "@/components/nav/menu-sheet"
import { MenuTardio } from "@/components/nav/menu-tardio"

/* Mesmo botão "Menu" de components/nav/site-header.tsx.
 * MUN-06: a 1ª tecla no campo chega inteira quando o sheet vira busca em
 * tela cheia (o estado "buscando" é lido na fase de bolha, não na captura). */
const gatilho = (
  <button
    type="button"
    className="press inline-flex size-11 items-center justify-center rounded-full border border-ink bg-mist-100 text-ui hover:bg-mist-200"
  >
    <ListIcon aria-hidden="true" className="size-5" />
    <span className="sr-only">Menu</span>
  </button>
)

const meta = {
  title: "Nav/MenuSheet",
  component: MenuSheet,
  args: { trigger: gatilho, abertoInicial: true },
  parameters: { layout: "fullscreen", nextjs: { navigation: { pathname: "/contos/amara" } } },
  decorators: [(Story) => <div className="min-h-svh p-4">{Story()}</div>],
} satisfies Meta<typeof MenuSheet>
export default meta
type Story = StoryObj<typeof meta>

/** Busca "Buscar no Korú" no topo; grupos Ler (Bíblia · Contos · Livro, só o que está no ar), Explorar (Personagens · Perguntas ao mundo) e Conta. */
export const Aberto: Story = {}
/** FLX-01: só a Bíblia saiu; Contos e Livro não aparecem (nunca link para 404). */
export const SoABiblia: Story = {
  name: "Só a Bíblia no ar (lançamento 1)",
  args: { portas: { contos: false, livro: null } },
  parameters: { nextjs: { navigation: { pathname: "/mundo" } } },
}
export const LivroAindaNao: Story = {
  name: "Bíblia e contos no ar, livro ainda não",
  args: { portas: { contos: true, livro: null } },
}
export const EmPersonagem: Story = {
  name: "Aberto numa ficha (Personagens atual)",
  parameters: { nextjs: { navigation: { pathname: "/personagens/temiku" } } },
}
export const Fechado: Story = { args: { abertoInicial: false } }
export const Tardio: Story = {
  name: "MenuTardio (baixa no primeiro toque)",
  render: () => <MenuTardio trigger={gatilho} />,
}
