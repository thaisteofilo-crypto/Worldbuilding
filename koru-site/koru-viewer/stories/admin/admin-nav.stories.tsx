import type { Meta, StoryObj } from "@storybook/nextjs-vite"

import { AdminNav } from "@/components/admin/admin-nav"

/*
 * R6 (ADM-12): 4 portas por tarefa, Escrever · Leitoras · Conexões · Site.
 * "Escrever" é o painel (volta em 1 toque); "Site" é o antigo Arquivo.
 */
const meta = {
  title: "Admin/AdminNav",
  component: AdminNav,
  parameters: { layout: "fullscreen", nextjs: { navigation: { pathname: "/admin" } } },
} satisfies Meta<typeof AdminNav>
export default meta
type Story = StoryObj<typeof meta>

export const Escrever: Story = {}
export const NoTexto: Story = { parameters: { nextjs: { navigation: { pathname: "/admin/texto/contos/amara" } } } }
export const Leitoras: Story = { parameters: { nextjs: { navigation: { pathname: "/admin/leitoras" } } } }
export const Conexoes: Story = { parameters: { nextjs: { navigation: { pathname: "/admin/conexoes" } } } }
/** Site → Imagens (o menu leva a /admin/arquivo, que abre a aba). Todo item tem alvo de 44×44 (RESP-02). */
export const Site: Story = { parameters: { nextjs: { navigation: { pathname: "/admin/arquivo/imagens" } } } }
/** 320px: as 4 portas cabem numa linha, sem menu escondido. */
export const Celular320: Story = { globals: { viewport: { value: "mobile1" } } }
